import { NextRequest, NextResponse } from "next/server";
import { SanityServerClient as client } from "@/app/lib/sanity.clientServerDev";
import { claimPendingPurchases } from "@/app/lib/claimPendingPurchases";
import { sendGuestPurchaseEmail } from "@/app/lib/guestPurchase";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Relance quotidienne des achats payés mais reliés à aucun compte.
 * - 1re relance à partir de J+1, 2e à partir de J+4 (au moins 2 jours d'écart), puis plus rien.
 * - Seuls les achats des 10 derniers jours sont concernés.
 * - Si un compte actif existe déjà pour l'adresse, l'achat lui est rattaché directement.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const REMINDER_AFTER_DAYS = [1, 4];
const MIN_DAYS_BETWEEN_REMINDERS = 2;
const MAX_AGE_DAYS = 10;

type UnclaimedPurchase = {
    _id: string;
    email: string;
    stripePaymentId: string;
    locale?: string;
    purchasedAt: string;
    claimRemindersSent?: number;
    lastClaimReminderAt?: string;
    referenceKey?: string;
    titleFr?: string;
    titleEn?: string;
};

function isAuthorizedCronRequest(request: NextRequest): boolean {
    const expectedSecret = String(process.env.CRON_SECRET || "").trim();
    const authHeader = String(request.headers.get("authorization") || "").trim();

    if (process.env.NODE_ENV !== "production" && !expectedSecret) {
        return true;
    }
    if (!expectedSecret) {
        return false;
    }
    return authHeader === `Bearer ${expectedSecret}`;
}

export async function GET(request: NextRequest) {
    if (!isAuthorizedCronRequest(request)) {
        return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const now = Date.now();
    const result = { checked: 0, remindersSent: 0, claimed: 0, failed: 0 };

    try {
        const purchases = (await client.fetch(
            `*[_type == "pendingPurchase"
                && status == "paid"
                && !defined(assignedTo)
                && purchasedAt >= $since
                && purchasedAt <= $until
            ]{
                _id, email, stripePaymentId, locale, purchasedAt, claimRemindersSent, lastClaimReminderAt,
                "referenceKey": items[0].referenceKey,
                "titleFr": items[0].productRef->title.fr,
                "titleEn": items[0].productRef->title.en
            }`,
            {
                since: new Date(now - MAX_AGE_DAYS * DAY_MS).toISOString(),
                until: new Date(now - REMINDER_AFTER_DAYS[0] * DAY_MS).toISOString(),
            },
        )) as UnclaimedPurchase[];

        for (const purchase of purchases) {
            result.checked++;
            const email = String(purchase.email || "").trim().toLowerCase();
            if (!email) continue;

            try {
                // Compte actif déjà créé mais achat pas encore rattaché (ex. pas reconnecté depuis) → on rattache
                const user = (await client.fetch(`*[_type == "user" && lower(email) == $email && isActive == true][0]{ _id, email }`, { email })) as {
                    _id: string;
                    email: string;
                } | null;
                if (user?._id) {
                    const claim = await claimPendingPurchases({ email: user.email, userId: user._id });
                    if (claim?.claimed) result.claimed++;
                    continue;
                }

                const sent = Number(purchase.claimRemindersSent || 0);
                const ageDays = (now - Date.parse(purchase.purchasedAt)) / DAY_MS;
                const nextThreshold = REMINDER_AFTER_DAYS[sent];
                if (nextThreshold === undefined || ageDays < nextThreshold) continue;
                const lastReminderAt = purchase.lastClaimReminderAt ? Date.parse(purchase.lastClaimReminderAt) : 0;
                if (lastReminderAt && now - lastReminderAt < MIN_DAYS_BETWEEN_REMINDERS * DAY_MS) continue;

                const ok = await sendGuestPurchaseEmail({
                    email,
                    stripePaymentId: purchase.stripePaymentId,
                    localeLike: purchase.locale,
                    referenceKey: purchase.referenceKey,
                    productLabel: String(purchase.locale || "").startsWith("en") ? purchase.titleEn || purchase.titleFr : purchase.titleFr || purchase.titleEn,
                    kind: "reminder",
                });
                if (!ok) {
                    result.failed++;
                    continue;
                }

                await client
                    .patch(purchase._id)
                    .set({ claimRemindersSent: sent + 1, lastClaimReminderAt: new Date().toISOString() })
                    .commit();
                result.remindersSent++;
            } catch (error) {
                result.failed++;
                console.error("[ClaimReminders] purchase failed", { purchaseId: purchase._id, error });
            }
        }

        return NextResponse.json({ ok: true, ...result });
    } catch (error) {
        console.error("[ClaimReminders] failed", error);
        return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Claim reminders failed", ...result }, { status: 500 });
    }
}

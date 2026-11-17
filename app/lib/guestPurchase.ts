import "server-only";

import Stripe from "stripe";
import { SanityServerClient as client } from "@/app/lib/sanity.clientServerDev";
import { getDefaultMailOptions, htmlToText, transporter } from "@/app/lib/nodemailer";
import { buildGuestPurchaseMailMessage, resolvePurchaseDashboardBasePath } from "@/app/lib/purchaseMessages";
import { getActivateToken } from "@/app/lib/utils";
import { getTokenExpiration } from "@/app/lib/constantes";

/**
 * Achat effectué sans compte connecté : contexte affiché sur la page de succès
 * et sur la page d'inscription, et e-mails envoyés à l'acheteur tant que l'achat
 * n'est pas relié à un compte.
 */

export type GuestAccountStatus = "none" | "inactive" | "active";

export type GuestPurchaseContext = {
    email: string;
    accountStatus: GuestAccountStatus;
    /** Chemin du dashboard sans préfixe de langue (ex. "/fide/dashboard"). */
    dashboardPath: string;
    /** true si l'achat est déjà relié à un compte. */
    assigned: boolean;
};

const PAYMENT_INTENT_ID_PATTERN = /^pi_[A-Za-z0-9]{8,64}$/;

let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) return null;
    if (!stripeClient) stripeClient = new Stripe(key, { apiVersion: "2025-02-24.acacia" });
    return stripeClient;
}

export function isPaymentIntentId(value: unknown): value is string {
    return typeof value === "string" && PAYMENT_INTENT_ID_PATTERN.test(value);
}

async function getAccountStatus(email: string): Promise<GuestAccountStatus> {
    const user = (await client.fetch(`*[_type == "user" && lower(email) == $email][0]{ isActive }`, { email })) as { isActive?: boolean } | null;
    if (!user) return "none";
    return user.isActive === true ? "active" : "inactive";
}

/**
 * Retrouve l'adresse de paiement et l'état du compte à partir d'un PaymentIntent.
 * Cherche d'abord l'achat enregistré par le webhook, puis Stripe (le webhook peut
 * arriver après l'affichage de la page de succès). Renvoie null si le paiement
 * n'est pas confirmé ou introuvable.
 */
export async function getGuestPurchaseContext(paymentIntentId: unknown): Promise<GuestPurchaseContext | null> {
    if (!isPaymentIntentId(paymentIntentId)) return null;

    try {
        const pending = (await client.fetch(
            `*[_type == "pendingPurchase" && _id == $id][0]{ email, status, "assigned": defined(assignedTo), "referenceKey": items[0].referenceKey }`,
            { id: `pendingPurchase_${paymentIntentId}` },
        )) as { email?: string; status?: string; assigned?: boolean; referenceKey?: string } | null;

        let email = "";
        let referenceKey: string | undefined;
        let assigned = false;

        if (pending?.email && (pending.status === "paid" || pending.status === "assigned")) {
            email = pending.email;
            referenceKey = pending.referenceKey;
            assigned = pending.assigned === true;
        } else {
            const stripe = getStripe();
            if (!stripe) return null;
            const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
            if (paymentIntent.status !== "succeeded") return null;
            email = paymentIntent.metadata?.email || paymentIntent.receipt_email || "";
            const productSlug = paymentIntent.metadata?.productSlug;
            if (productSlug) {
                referenceKey = (await client.fetch(`*[_type == "product" && slug.current == $productSlug][0].referenceKey`, { productSlug })) || undefined;
            }
        }

        email = email.trim().toLowerCase();
        if (!email) return null;

        return {
            email,
            accountStatus: await getAccountStatus(email),
            dashboardPath: resolvePurchaseDashboardBasePath(referenceKey),
            assigned,
        };
    } catch (error) {
        console.error("[GuestPurchase] context lookup failed", { paymentIntentId, error });
        return null;
    }
}

/**
 * Envoie l'e-mail adapté à l'état du compte à l'adresse de paiement :
 * aucun compte → « créez votre compte » ; compte non activé → lien d'activation (renouvelé).
 * Compte actif → rien (l'achat est rattaché et l'e-mail de confirmation part déjà).
 * Ne lève jamais ; renvoie true si un e-mail est parti.
 */
export async function sendGuestPurchaseEmail(params: {
    email: string;
    stripePaymentId: string;
    localeLike?: string | null;
    referenceKey?: string | null;
    productLabel?: string | null;
    kind: "initial" | "reminder";
}): Promise<boolean> {
    try {
        const email = params.email.trim().toLowerCase();
        const user = (await client.fetch(`*[_type == "user" && lower(email) == $email][0]{ _id, isActive, activateToken, tokenExpiration }`, { email })) as {
            _id: string;
            isActive?: boolean;
            activateToken?: string;
            tokenExpiration?: string;
        } | null;
        if (user?.isActive === true) return false;

        let mail;
        if (user?._id) {
            // On réutilise le jeton encore valable (pour ne pas casser le lien de l'e-mail d'activation déjà reçu),
            // sinon on en crée un nouveau
            const stillValid = !!user.activateToken && !!user.tokenExpiration && Date.parse(user.tokenExpiration) > Date.now() + 60 * 60 * 1000;
            let activateToken = user.activateToken as string;
            if (!stillValid) {
                activateToken = getActivateToken();
                await client.patch(user._id).set({ activateToken, tokenExpiration: getTokenExpiration() }).commit();
            }
            mail = buildGuestPurchaseMailMessage({ ...params, email, accountStatus: "inactive", activateToken });
        } else {
            mail = buildGuestPurchaseMailMessage({ ...params, email, accountStatus: "none" });
        }

        const html = `<html><div style="font-family: Arial, sans-serif; font-size: 16px; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto;">${mail.bodyHtml}</div></html>`;
        await transporter.sendMail({
            ...getDefaultMailOptions({ to: email, html, text: htmlToText(html) }),
            subject: mail.subject,
        });
        console.info("[GuestPurchase] email sent", { kind: params.kind, accountStatus: user?._id ? "inactive" : "none", stripePaymentId: params.stripePaymentId });
        return true;
    } catch (error) {
        console.error("[GuestPurchase] email failed", { kind: params.kind, stripePaymentId: params.stripePaymentId, error });
        return false;
    }
}

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { SanityServerClient as client } from "@/app/lib/sanity.clientServerDev";
import { claimPendingPurchases } from "@/app/lib/claimPendingPurchases";
import { resolveAuthLocale } from "@/app/lib/authMailMessages";
import { acquisitionSourceFromCoupon, normalizeAcquisitionSource } from "@/app/lib/acquisition";
import { sendMetaPurchaseEvent } from "@/app/lib/metaConversions";
import { sendPurchaseNotification, shouldNotifyPurchase } from "@/app/lib/purchaseNotification";
import { sendGuestPurchaseEmail } from "@/app/lib/guestPurchase";

export const dynamic = "force-dynamic";


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: "2025-02-24.acacia",
});

export const runtime = "nodejs";

const queryUserByEmail = `*[_type == "user" && lower(email) == $email][0]{
  _id, email, isActive
}`;

const queryUserById = `*[_type == "user" && _id == $userId][0]{
  _id, email, isActive
}`;

const queryProduct = `*[_type == "product" && slug.current == $productSlug][0]{
  _id,
  referenceKey,
  "titleFr": title.fr,
  "titleEn": title.en,
  benefits[]{
    benefitType,
    referenceKey,
    creditAmount,
    accessDuration
  }
}`;

function uuid() {
    return globalThis.crypto.randomUUID();
}

function parseOptionalNumber(value?: string): number | undefined {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

export async function POST(req: NextRequest) {
    const sig = req.headers.get("stripe-signature") as string;
    let event: Stripe.Event;

    try {
        const body = await req.text();
        event = await stripe.webhooks.constructEventAsync(body, sig, process.env.STRIPE_WEBHOOK_SECRET as string);
    } catch (err) {
        const message = `Erreur de vérification de la signature du webhook : ${(err as Error).message}`;
        console.error(message);
        return new NextResponse(message, { status: 400 });
    }

    // On ne traite que le paiement confirmé
    if (event.type !== "payment_intent.succeeded") {
        return new NextResponse("Événement non traité", { status: 200 });
    }

    const paymentIntent = event.data.object as Stripe.PaymentIntent;

    const productSlug = paymentIntent.metadata?.productSlug;
    const quantityRaw = paymentIntent.metadata?.quantity;
    const metadataEmail = paymentIntent.metadata?.email;
    const metadataLocale = paymentIntent.metadata?.locale;
    const metadataUserId = paymentIntent.metadata?.userId;
    const metadataCouponId = paymentIntent.metadata?.couponId;
    const metadataCouponCode = paymentIntent.metadata?.couponCode;
    const metadataCouponRuleIndex = paymentIntent.metadata?.couponRuleIndex;
    const metadataCouponStackable = paymentIntent.metadata?.couponStackable;
    const metadataCouponDiscountType = paymentIntent.metadata?.couponDiscountType;
    const metadataCouponDiscountValue = paymentIntent.metadata?.couponDiscountValue;
    const metadataCouponDiscountAmount = paymentIntent.metadata?.couponDiscountAmount;
    const metadataCouponAmountBefore = paymentIntent.metadata?.couponAmountBefore;
    const metadataCouponAmountAfter = paymentIntent.metadata?.couponAmountAfter;
    const acquisitionSource =
        acquisitionSourceFromCoupon(metadataCouponCode) ||
        normalizeAcquisitionSource(paymentIntent.metadata?.acquisitionSource) ||
        "unknown";

    const receiptEmail = paymentIntent.receipt_email || undefined;
    const buyerEmail = (metadataEmail || receiptEmail || "").trim().toLowerCase();

    const stripePaymentId = paymentIntent.id;
    const stripeCustomerId = typeof paymentIntent.customer === "string" ? paymentIntent.customer : undefined;
    const locale = resolveAuthLocale(metadataLocale);

    const qty = Number.parseInt(String(quantityRaw || "1"), 10) || 1;

    // ⚠️ Si metadata/email manquent, un retry Stripe ne corrigera pas le problème → on log + 200
    if (!buyerEmail) {
        console.error("Webhook: email manquant (metadata.email ou receipt_email).", {
            stripePaymentId,
        });
        return new NextResponse("Ignored", { status: 200 });
    }

    if (!productSlug) {
        console.error("Webhook: productSlug manquant dans metadata.", { stripePaymentId });
        return new NextResponse("Ignored", { status: 200 });
    }

    try {
        // 1) Récup produit + benefits (snapshot)
        const product = await client.fetch(queryProduct, { productSlug });

        // Idem : si produit introuvable, retry ne changera rien → log + 200
        if (!product?._id || !Array.isArray(product?.benefits) || product.benefits.length === 0) {
            console.error("Webhook: produit introuvable ou benefits vides", {
                productSlug,
                stripePaymentId,
            });
            return new NextResponse("Ignored", { status: 200 });
        }

        // 2) Idempotence béton : ID déterministe + createIfNotExists
        const pendingId = `pendingPurchase_${stripePaymentId}`;

        const pendingDoc = {
            _id: pendingId,
            _type: "pendingPurchase",
            email: buyerEmail,
            stripePaymentId,
            stripeCustomerId,
            locale,
            purchasedAt: new Date(paymentIntent.created * 1000).toISOString(),
            status: "paid",
            source: acquisitionSource,
            amountPaid: Number(paymentIntent.amount_received || paymentIntent.amount || 0) / 100,
            currency: String(paymentIntent.currency || "").toUpperCase(),
            items: [
                {
                    _key: uuid(),
                    productRef: { _type: "reference", _ref: product._id },
                    referenceKey: product.referenceKey,
                    quantity: qty,
                    benefitsSnapshot: (product.benefits || []).map((b: any) => ({
                        _key: uuid(),
                        benefitType: b.benefitType,
                        referenceKey: b.referenceKey,
                        creditAmount: b.creditAmount,
                        accessDuration: b.accessDuration ?? null,
                    })),
                },
            ],
        };

        // Sert à n'envoyer la notification interne qu'au premier passage (Stripe peut renvoyer l'événement)
        const isFirstDelivery = !(await client.getDocument(pendingId));

        // Si Stripe envoie 2 fois en parallèle, un seul doc sera créé
        await client.createIfNotExists(pendingDoc);

        // 3) Récup user (priorité metadata.userId, fallback email)
        console.log("[webhook] buyerEmail:", buyerEmail);
        let dbUser = null as null | { _id?: string; email?: string; isActive?: boolean };
        const cleanUserId = String(metadataUserId || "").trim();
        if (cleanUserId) {
            dbUser = await client.fetch(queryUserById, { userId: cleanUserId });
        }
        if (!dbUser?._id) {
            dbUser = await client.fetch(queryUserByEmail, { email: buyerEmail });
        }
        console.log("[webhook] dbUser:", dbUser);

        if (dbUser?._id) {
            console.log("[webhook] isActive:", dbUser.isActive);
        }

        // Notification interne pour les achats pack exam / examens blancs (ne lève jamais)
        if (isFirstDelivery && shouldNotifyPurchase(productSlug)) {
            await sendPurchaseNotification({
                productSlug,
                quantity: qty,
                buyerEmail,
                amountPaid: pendingDoc.amountPaid,
                currency: pendingDoc.currency,
                purchasedAt: pendingDoc.purchasedAt,
                stripePaymentId,
                acquisitionSource,
                couponCode: metadataCouponCode,
                hasAccount: Boolean(dbUser?._id),
            });
        }

        // 4) Journal de consommation coupon (si coupon appliqué)
        if (metadataCouponId && metadataCouponCode) {
            const couponDiscountType = ["percentage", "flatDiscount", "newPrice"].includes(String(metadataCouponDiscountType || ""))
                ? (metadataCouponDiscountType as "percentage" | "flatDiscount" | "newPrice")
                : undefined;

            const couponRedemptionDoc = {
                _id: `couponRedemption_${stripePaymentId}`,
                _type: "couponRedemption",
                couponRef: { _type: "reference", _ref: metadataCouponId },
                couponCode: metadataCouponCode,
                status: "consumed",
                stripePaymentId,
                ...(dbUser?._id ? { userRef: { _type: "reference", _ref: dbUser._id } } : {}),
                ...(buyerEmail ? { userEmail: buyerEmail } : {}),
                productRef: { _type: "reference", _ref: product._id },
                productSlug,
                quantity: qty,
                currency: String(paymentIntent.currency || "").toUpperCase(),
                amountBeforeCoupon: parseOptionalNumber(metadataCouponAmountBefore),
                amountAfterCoupon: parseOptionalNumber(metadataCouponAmountAfter),
                discountAmount: parseOptionalNumber(metadataCouponDiscountAmount),
                discountValue: parseOptionalNumber(metadataCouponDiscountValue),
                ...(couponDiscountType ? { discountType: couponDiscountType } : {}),
                stackable: metadataCouponStackable === "1",
                appliedRuleIndex: parseOptionalNumber(metadataCouponRuleIndex),
                consumedAt: new Date(paymentIntent.created * 1000).toISOString(),
            };

            await client.createIfNotExists(couponRedemptionDoc);
        }

        // 5) Optionnel : si user existe déjà et actif → claim immédiatement
        if (dbUser?._id && dbUser?.isActive === true) {
            const res = await claimPendingPurchases({ email: buyerEmail, userId: dbUser._id });
            console.log("[webhook] claim result:", res);
        }

        // 6) Pas de compte actif : l'achat reste en attente → on explique à l'acheteur comment y accéder
        if (isFirstDelivery && !(dbUser?._id && dbUser?.isActive === true)) {
            await sendGuestPurchaseEmail({
                email: buyerEmail,
                stripePaymentId,
                localeLike: locale,
                referenceKey: product.referenceKey,
                productLabel: locale === "en" ? product.titleEn || product.titleFr : product.titleFr || product.titleEn,
                kind: "initial",
            });
        }

        // 7) API Conversions Meta (même event_id que le pixel : Meta déduplique, y compris en cas de retry Stripe)
        await sendMetaPurchaseEvent({
            eventId: stripePaymentId,
            eventTime: paymentIntent.created,
            email: buyerEmail,
            value: pendingDoc.amountPaid,
            currency: pendingDoc.currency,
            productSlug,
            quantity: qty,
            metadata: paymentIntent.metadata,
        });

        return new NextResponse("Webhook traité avec succès", { status: 200 });
    } catch (error) {
        console.error("Erreur webhook:", error);
        // Ici, on garde 500 : un retry Stripe peut aider si c'est une panne temporaire
        return new NextResponse("Erreur lors du traitement du webhook", { status: 500 });
    }
}

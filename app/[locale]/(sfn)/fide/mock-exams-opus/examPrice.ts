import "server-only";

// Le prix de l'examen blanc à l'unité, lu dans le produit « mock_exam » (comme la page de paiement le calcule).
// Sert à l'onglet « Mes Examens » et à la page de vente /fide/mock-exams : aucun prix écrit en dur.

import { SanityServerClient as client } from "@/app/lib/sanity.clientServerDev";
import { getAmount } from "@/app/serverActions/stripeActions";
import type { ProductFetch } from "@/app/types/sfn/stripe";

const EXAM_PRODUCT_QUERY = `*[_type == "product" && referenceKey == "mock_exam" && slug.current == "mock_exam"][0]`;

export type ExamUnitPrice = {
    /** Prix payé aujourd'hui, en CHF. */
    amount: number;
    /** Prix sans réduction, en CHF (égal à « amount » sans offre). */
    regularAmount: number;
    /** Réduction en pour cent, arrondie (0 sans offre). */
    discountPercent: number;
};

/** Le prix de l'examen à l'unité, ou null si le produit est introuvable. */
export async function examUnitPrice(): Promise<ExamUnitPrice | null> {
    try {
        const product = await client.fetch<ProductFetch | null>(EXAM_PRODUCT_QUERY);
        if (!product) return null;
        const { pricingDetails } = await getAmount(product, "1", "CHF", undefined);
        const amount = pricingDetails.amount;
        const regularAmount = Math.max(amount, pricingDetails.initialAmount || amount);
        const discountPercent = regularAmount > amount ? Math.round((1 - amount / regularAmount) * 100) : 0;
        return { amount, regularAmount, discountPercent };
    } catch {
        return null;
    }
}

/** « 49 CHF », « 19.50 CHF ». */
export const chfText = (amount: number) => `${Number.isInteger(amount) ? amount : amount.toFixed(2)} CHF`;

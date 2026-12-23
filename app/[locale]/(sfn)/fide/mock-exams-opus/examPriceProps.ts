// Le prix de l'examen à l'unité, lu dans le produit par la page (app/lib/fideExams/examPrice.ts).
export type MockExamPrice = { amount: number; regularAmount: number; discountPercent: number };

/** « 20 », « 19.50 » (le « CHF » est dans les textes). */
export const priceNumber = (amount: number) => (Number.isInteger(amount) ? String(amount) : amount.toFixed(2));

/** Les textes actuels du site ont « 20 CHF » écrit en dur dans les boutons : on y met le vrai prix. */
export const withPrice = (text: string, amount: number) => text.replace(/\b20\b/, priceNumber(amount));

import type { ReactNode } from "react";
import { MockExamCheckoutCTA } from "../../mock-exams/components/checkout/MockExamCheckoutCTA";

/** Le mot surligné, comme dans le tableau de bord. */
export const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;

/** Les titres des dictionnaires marquent le mot fort avec <hs5>. */
export const richTitle = { hs5: mark, br: () => <br /> };

/** Pas de « ? » seul à la ligne : l'espace avant la ponctuation française devient insécable. */
export const tidy = (text: string) => text.replace(/ ([?!:;»])/g, "\u00a0$1");

/** La note entourée à la main de la page de résultats. */
export function Circled({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
    return (
        <span className={`mxo-circled ${className}`}>
            {label ? <span className="sr-only">{label} </span> : null}
            {children}
            <svg aria-hidden viewBox="0 0 140 106" fill="none" stroke="currentColor" strokeLinecap="round" preserveAspectRatio="none">
                <path pathLength="1" strokeWidth="5" d="M92 9C54 3 6 25 6 59c0 26 30 42 70 37 36-4 60-25 57-51C130 18 98 7 62 12" />
                <path pathLength="1" strokeWidth="2.5" d="M116 22C83 0 18 21 10 54c-8 38 49 57 93 37" />
            </svg>
        </span>
    );
}

type BuyProps = {
    /** « Hero », « Online » ou « Offer.main » du dictionnaire, déjà traduits. */
    labels: { cta: string; ctaUseCredit: string; ctaDisabled: string; disabledHasCredit: string; disabledNoTemplates: string };
    tone?: "ink" | "gold";
};

/** Le vrai bouton d'achat du site (crédit déjà acheté compris), habillé comme les boutons de l'examen. */
export function BuyButton({ labels, tone = "ink" }: BuyProps) {
    const button = `mxo-button is-${tone}`;
    return (
        <MockExamCheckoutCTA
            labels={labels}
            containerClassName="mxo-buy"
            ctaClassName={button}
            useCreditClassName={button}
            disabledClassName={`${button} is-off`}
            disabledMessageClassName="mxo-buy-note"
        />
    );
}

import type { ReactNode } from "react";
import { fill } from "../copy";

export type Offers = { classic: { price: number; checkout: string | null }; premium: { price: number; checkout: string | null } };

/** Page d'essai : toujours montrée comme à un visiteur, même connecté avec le Pack. Mettre à false pour la vraie page. */
export const VISITOR_VIEW = true;

/** « Quel pack est [pour vous] ? » : le mot entre crochets passe au surligneur. */
export function Title({ children, as: Tag = "h2", className = "pfo-h2" }: { children: string; as?: "h2" | "h3"; className?: string }) {
    return <Tag className={className}>{marked(children)}</Tag>;
}
export function marked(text: string): ReactNode {
    const [before, word, after] = fill(text).split(/[[\]]/);
    if (word === undefined) return before;
    return (
        <>
            {before}
            <span className="pfo-nowrap">
                <mark>{word}</mark>
                {after}
            </span>
        </>
    );
}

export function Price({ value, className = "" }: { value: number; className?: string }) {
    return (
        <span className={`pfo-price ${className}`}>
            {Number.isInteger(value) ? value : value.toFixed(2)} <small>CHF</small>
        </span>
    );
}

/** La note entourée à la main de la page de résultats. */
export function Circled({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
    return (
        <span className={`pfo-circled ${className}`}>
            {label ? <span className="sr-only">{label} </span> : null}
            {children}
            <svg aria-hidden viewBox="0 0 140 106" fill="none" stroke="currentColor" strokeLinecap="round" preserveAspectRatio="none">
                <path pathLength="1" strokeWidth="5" d="M92 9C54 3 6 25 6 59c0 26 30 42 70 37 36-4 60-25 57-51C130 18 98 7 62 12" />
                <path pathLength="1" strokeWidth="2.5" d="M116 22C83 0 18 21 10 54c-8 38 49 57 93 37" />
            </svg>
        </span>
    );
}

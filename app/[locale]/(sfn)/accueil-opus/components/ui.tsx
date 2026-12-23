import { Fragment, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { fill } from "../copy";
import { PACK_PAGE } from "../routes";

/** « Une situation, [deux packs] » : les mots entre crochets passent au surligneur. */
export function marked(text: string): ReactNode {
    const [before, word, after] = fill(text).split(/[[\]]/);
    if (word === undefined) return before;
    return (
        <>
            {before}
            <mark>{word}</mark>
            {after}
        </>
    );
}
export function Title({ children, className = "ho-h2" }: { children: string; className?: string }) {
    return <h2 className={className}>{marked(children)}</h2>;
}

const LINKS: Record<string, string> = {
    mock: "/fide/mock-exams",
    pack: `${PACK_PAGE}#packs`,
    private: "/fide/private-courses",
    scenarios: "/fide/exams",
    contact: "#contact",
};
/** Transforme <mock>…</mock>, <pack>…</pack>… en liens. */
export function linked(text: string, values?: Record<string, string | number>): ReactNode {
    return fill(text, values)
        .split(/(<(\w+)>[^<]*<\/\2>)/)
        .map((part, index, parts) => {
            const match = part.match(/^<(\w+)>([^<]*)<\/\1>$/);
            if (match) return <Link key={index} href={LINKS[match[1]] ?? "/fide"} className="ho-inline">{match[2]}</Link>;
            // split() rend aussi le nom de la balise capturé : on l'ignore.
            return index % 3 === 2 && parts[index - 1]?.startsWith(`<${part}>`) ? null : <Fragment key={index}>{part}</Fragment>;
        });
}

/** La note entourée au stylo de la page de résultats. */
export function Circled({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
    return (
        <span className={`ho-circled ${className}`}>
            {label ? <span className="sr-only">{label} </span> : null}
            {children}
            <svg aria-hidden viewBox="0 0 140 106" fill="none" stroke="currentColor" strokeLinecap="round" preserveAspectRatio="none">
                <path strokeWidth="5" d="M92 9C54 3 6 25 6 59c0 26 30 42 70 37 36-4 60-25 57-51C130 18 98 7 62 12" />
                <path strokeWidth="2.5" d="M116 22C83 0 18 21 10 54c-8 38 49 57 93 37" />
            </svg>
        </span>
    );
}

export function Price({ value }: { value: number }) {
    return (
        <span className="ho-price">
            {Number.isInteger(value) ? value : value.toFixed(2)} <small>CHF</small>
        </span>
    );
}

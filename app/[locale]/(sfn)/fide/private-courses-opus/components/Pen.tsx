import type { ReactNode } from "react";

/** Le double trait du prof sous un mot du titre. */
export function Underlined({ children }: { children: ReactNode }) {
    return (
        <span className="cpo-pen">
            {children}
            <svg aria-hidden viewBox="0 0 200 24" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round">
                <path vectorEffect="non-scaling-stroke" d="M3 9C52 3 128 3 197 7" />
                <path vectorEffect="non-scaling-stroke" d="M12 20C70 13 140 14 186 18" />
            </svg>
        </span>
    );
}

/** Le mot barré du grand titre. */
export function Struck({ children }: { children: ReactNode }) {
    return (
        <span className="cpo-struck">
            <span>{children}</span>
            <svg aria-hidden viewBox="0 0 200 60" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path vectorEffect="non-scaling-stroke" d="M5 42C58 22 126 20 195 10C140 26 74 34 22 52" />
            </svg>
        </span>
    );
}

export function Circled({ children, label }: { children: ReactNode; label?: string }) {
    return (
        <span className="cpo-circled">
            {label ? <span className="sr-only">{label} </span> : null}
            {children}
            <svg aria-hidden viewBox="0 0 140 106" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round">
                <path vectorEffect="non-scaling-stroke" d="M92 9C54 3 6 25 6 59c0 26 30 42 70 37 36-4 60-25 57-51C130 18 98 7 62 12" />
            </svg>
        </span>
    );
}

/** Les textes des dictionnaires contiennent des balises. On garde seulement les mots en valeur des titres (<hs1>…</hs1>). */
export const plain = (text: string) =>
    text
        .replace(/<br><\/br>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/ ([?!:;%»])/g, "\u00a0$1")
        .trim();

export function marked(text: string): ReactNode {
    const match = text.match(/^(.*?)<(hs\d)>(.*?)<\/\2>(.*)$/);
    if (!match) return plain(text);
    const [, before, , word, after] = match;
    const clean = (part: string) => part.replace(/<[^>]+>/g, "").replace(/ ([?!:;%»])/g, "\u00a0$1");
    return (
        <>
            {clean(before)}
            <Underlined>{clean(word)}</Underlined>
            {clean(after)}
        </>
    );
}

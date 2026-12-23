import type { ReactNode } from "react";
import { Check, X } from "lucide-react";

/** Le cadre d'une épreuve : le titre surligné, la partie, puis deux colonnes comme pendant l'examen. */
export function DemoFrame({ title, part, left, right }: { title: string[]; part: string; left: ReactNode; right: ReactNode }) {
    return (
        <div className="mxo-screen">
            <header>
                <h3 lang="fr">
                    {title[0]} <mark>{title[1]}</mark>
                </h3>
                <p>{part}</p>
            </header>
            <div className="mxo-screen-cols">
                <div>{left}</div>
                <div>{right}</div>
            </div>
        </div>
    );
}

export function Verdict({ ok, children }: { ok: boolean; children: ReactNode }) {
    return (
        <div className={`mxo-verdict ${ok ? "is-ok" : "is-ko"}`} role="status">
            <i aria-hidden>{ok ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</i>
            <div>{children}</div>
        </div>
    );
}

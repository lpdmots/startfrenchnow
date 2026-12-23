"use client";

import { useState, type ReactNode } from "react";

/** Un texte long replié sur quelques lignes, avec un bouton pour tout lire. */
export function ReadMore({ children, more, less }: { children: ReactNode; more: string; less: string }) {
    const [open, setOpen] = useState(false);

    return (
        <div className={`hf-more${open ? " is-open" : ""}`}>
            <div className="hf-more-text">{children}</div>
            <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
                {open ? less : more}
            </button>
        </div>
    );
}

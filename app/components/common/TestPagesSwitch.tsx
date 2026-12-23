"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useConsentBannerOffset } from "@/app/hooks/useConsentBannerOffset";
import { getPathname, usePathname } from "@/i18n/navigation";
import styles from "./TestPagesSwitch.module.css";

/** Les pages d'essai à comparer. À retirer avec elles, une fois la version choisie. */
const GROUPS: { name: string; pages: Record<string, string> }[] = [
    {
        name: "Accueil",
        pages: { GPT: "/accueil-codex", Fable: "/home-fable", Opus: "/accueil-opus" },
    },
    {
        name: "Pack FIDE",
        pages: { GPT: "/fide/pack-fide-codex", Fable: "/fide/pack-fide-fable", Opus: "/fide/pack-fide-opus" },
    },
    {
        name: "Examens blancs",
        pages: { GPT: "/fide/mock-exams-codex", Fable: "/fide/mock-exams-fable", Opus: "/fide/mock-exams-opus" },
    },
    {
        name: "Cours privés",
        pages: { GPT: "/fide/private-courses-codex", Fable: "/fide/private-courses-fable", Opus: "/fide/private-courses-opus" },
    },
    {
        name: "Test FIDE",
        pages: { GPT: "/fide-codex", Fable: "/fide-fable", Opus: "/fide/fide-opus" },
    },
];

export default function TestPagesSwitch() {
    const pathname = usePathname();
    const locale = useLocale();
    const banner = useConsentBannerOffset();
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!open) return;
        const outside = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [open]);

    const here = GROUPS.flatMap(({ name, pages }) => Object.entries(pages).map(([model, href]) => ({ name, model, href }))).find(({ href }) => href === pathname);
    if (!here) return null;

    return (
        <nav ref={root} className={styles.switch} data-open={open || undefined} style={{ bottom: banner + 12 }} aria-label="Pages d'essai">
            {open ? (
                <div className={styles.panel} id="test-pages">
                    {GROUPS.map(({ name, pages }) => (
                        <div key={name}>
                            <span>{name}</span>
                            {Object.entries(pages).map(([model, href]) => (
                                // Lien simple : la page se recharge en entier, sans garder le CSS de la version précédente.
                                <a key={href} href={getPathname({ href, locale })} aria-current={href === pathname ? "page" : undefined}>
                                    {model}
                                </a>
                            ))}
                        </div>
                    ))}
                </div>
            ) : null}
            <button type="button" aria-expanded={open} aria-controls="test-pages" onClick={() => setOpen(!open)}>
                {here.name} <b>{here.model}</b>
            </button>
        </nav>
    );
}

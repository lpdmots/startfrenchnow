"use client";

import { useEffect, useState } from "react";
import type { PackCopy } from "../copy";

const SECTIONS = ["packs", "programme", "exam", "reviews", "faq"] as const;

/** Les onglets du tableau de bord, ici pour circuler dans la page. */
export function PageNav({ copy }: { copy: PackCopy["nav"] }) {
    const [current, setCurrent] = useState<string>("");
    useEffect(() => {
        const update = () => {
            const line = window.innerHeight * 0.35;
            const passed = SECTIONS.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
            setCurrent(passed[passed.length - 1] ?? "");
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <nav className="pfo-nav" aria-label={copy.label}>
            <div className="pfo-wrap">
                {SECTIONS.map((id) => (
                    <a key={id} href={`#${id}`} className={`is-${id}`} aria-current={current === id ? "true" : undefined}>
                        {copy[id]}
                    </a>
                ))}
                <a href="#packs" className="pfo-nav-cta">
                    {copy.cta}
                </a>
            </div>
        </nav>
    );
}

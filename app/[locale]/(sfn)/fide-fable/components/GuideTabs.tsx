"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";

type Props = { tabs: { id: string; name: string }[]; aria: string; pdf: string; pdfId: string };

/**
 * Les onglets du guide, toujours visibles comme ceux du tableau de bord : la rubrique en cours est surlignée.
 * Ce composant lance aussi l'apparition des blocs au défilement ([data-fg-reveal]). Sans JavaScript, tout reste visible.
 */
export function GuideTabs({ tabs, aria, pdf, pdfId }: Props) {
    const [current, setCurrent] = useState(-1);
    const list = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const root = document.querySelector<HTMLElement>(".fg-root");
        if (!root) return;

        // Ce qui est déjà à l'écran reste visible : on ne cache que ce qui se trouve plus bas.
        const items = Array.from(root.querySelectorAll<HTMLElement>("[data-fg-reveal]"));
        const limit = window.innerHeight * 0.94;
        items.forEach((el) => el.getBoundingClientRect().top < limit && el.classList.add("is-in"));
        root.classList.add("fg-js");
        const reveal = new IntersectionObserver(
            (entries) =>
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("is-in");
                    reveal.unobserve(entry.target);
                }),
            { rootMargin: "0px 0px -7% 0px" },
        );
        items.forEach((el) => !el.classList.contains("is-in") && reveal.observe(el));

        const sections = tabs.map((tab) => document.getElementById(tab.id));
        const update = () => {
            const line = window.innerHeight * 0.4;
            let index = -1;
            sections.forEach((section, i) => {
                if (section && section.getBoundingClientRect().top <= line) index = i;
            });
            setCurrent(index);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            reveal.disconnect();
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [tabs]);

    // Sur téléphone, la rangée défile : l'onglet en cours reste en vue, sans faire bouger la page.
    useEffect(() => {
        const row = list.current;
        const tab = row?.children[current] as HTMLElement | undefined;
        if (!row || !tab) return;
        const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
        row.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, [current]);

    return (
        <nav className="fg-tabs" aria-label={aria}>
            <div className="fg-wrap fg-tabs-in">
                <ul ref={list}>
                    {tabs.map((tab, i) => (
                        <li key={tab.id}>
                            <a href={`#${tab.id}`} aria-current={i === current ? "location" : undefined}>
                                <span>{tab.name}</span>
                            </a>
                        </li>
                    ))}
                </ul>
                <a className="fg-tabs-pdf" href={`#${pdfId}`}>
                    <Download size={17} aria-hidden />
                    <span>{pdf}</span>
                </a>
            </div>
        </nav>
    );
}

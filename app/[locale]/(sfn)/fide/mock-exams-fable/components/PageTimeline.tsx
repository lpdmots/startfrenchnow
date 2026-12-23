"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";

type Props = { steps: { id: string; name: string }[]; aria: string; cta: string; price: string; offerId: string };

/**
 * Le fil de la page, repris du fil des parties de l'examen : pastilles reliées, cochées une fois la section passée.
 * Ce composant lance aussi l'apparition des blocs au défilement ([data-eb-reveal]).
 */
export function PageTimeline({ steps, aria, cta, price, offerId }: Props) {
    const [current, setCurrent] = useState(-1);

    useEffect(() => {
        const root = document.querySelector<HTMLElement>(".eb-root");
        if (!root) return;

        // Ce qui est déjà à l'écran reste visible : on ne cache que ce qui se trouve plus bas.
        const items = Array.from(root.querySelectorAll<HTMLElement>("[data-eb-reveal]"));
        const limit = window.innerHeight * 0.94;
        items.forEach((el) => el.getBoundingClientRect().top < limit && el.classList.add("is-in"));
        root.classList.add("eb-js");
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

        const sections = steps.map((step) => document.getElementById(step.id));
        // Cinq mesures par défilement : assez léger pour se passer d'une file d'attente.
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
    }, [steps]);

    return (
        <nav className="eb-nav" aria-label={aria}>
            <div className="eb-wrap eb-nav-in">
                <ol className="eb-nav-steps">
                    {steps.map((step, i) => (
                        <li key={step.id} className={i < current ? "is-done" : i === current ? "is-current" : undefined}>
                            <a href={`#${step.id}`} aria-current={i === current ? "step" : undefined}>
                                <span className="eb-nav-mark">{i < current ? <Check size={16} strokeWidth={3} aria-hidden /> : i + 1}</span>
                                <span className="eb-nav-name">{step.name}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                <a className="eb-nav-buy" href={`#${offerId}`}>
                    <span>{cta}</span>
                    <b>{price}</b>
                    <ArrowRight size={17} aria-hidden />
                </a>
            </div>
        </nav>
    );
}

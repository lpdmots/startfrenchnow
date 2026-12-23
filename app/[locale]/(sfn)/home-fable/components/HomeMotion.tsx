"use client";

import { useEffect } from "react";

/** Lance l'apparition des blocs au défilement ([data-hf-reveal]). Sans JavaScript, tout reste visible. */
export function HomeMotion() {
    useEffect(() => {
        const root = document.querySelector<HTMLElement>(".hf-root");
        if (!root) return;

        // Ce qui est déjà à l'écran reste visible : on ne cache que ce qui se trouve plus bas.
        const items = Array.from(root.querySelectorAll<HTMLElement>("[data-hf-reveal]"));
        const limit = window.innerHeight * 0.94;
        items.forEach((el) => el.getBoundingClientRect().top < limit && el.classList.add("is-in"));
        root.classList.add("hf-js");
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
        return () => reveal.disconnect();
    }, []);

    return null;
}

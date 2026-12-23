"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

const STEPS = ["tests", "online", "reviews", "offer", "faq"] as const;

/** Le fil des parties de l'examen, qui sert ici de menu : les sections déjà lues sont cochées. */
export function ExamThread({ labels, amount }: { labels: Record<(typeof STEPS)[number] | "label", string>; amount: number }) {
    const [current, setCurrent] = useState(-1);

    useEffect(() => {
        const sections = STEPS.map((id) => document.getElementById(id));
        let frame = 0;
        const read = () => {
            frame = 0;
            const line = window.innerHeight * 0.4;
            let index = -1;
            sections.forEach((section, i) => {
                if (section && section.getBoundingClientRect().top <= line) index = i;
            });
            setCurrent(index);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(read);
        };
        read();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <nav className="mxo-thread" aria-label={labels.label}>
            <div className="mxo-wrap">
                <ol>
                    {STEPS.map((id, index) => {
                        const state = index < current ? "is-done" : index === current ? "is-current" : "";
                        return (
                            <li key={id} className={state}>
                                <a href={`#${id}`} aria-current={index === current ? "true" : undefined}>
                                    <i aria-hidden>{index < current ? <Check size={16} strokeWidth={3} /> : index + 1}</i>
                                    <span>{labels[id]}</span>
                                </a>
                            </li>
                        );
                    })}
                </ol>
                <a className="mxo-thread-price" href="#offer">
                    {Number.isInteger(amount) ? amount : amount.toFixed(2)} CHF
                </a>
            </div>
        </nav>
    );
}

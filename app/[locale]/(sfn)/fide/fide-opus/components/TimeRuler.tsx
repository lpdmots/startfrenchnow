"use client";

import { useEffect, useRef, useState } from "react";
import { Headphones, Mic, PenLine } from "lucide-react";

const PARTS = [
    { id: "parler", start: 0, length: 20, tone: "is-speak", Icon: Mic },
    { id: "comprendre", start: 20, length: 20, tone: "is-listen", Icon: Headphones },
    { id: "lire-ecrire", start: 40, length: 60, tone: "is-write", Icon: PenLine },
];

/** La règle de l'ouverture, collée en haut : le curseur avance dans les 100 minutes du test au fil de la lecture. */
export function TimeRuler({ names, unit, label }: { names: string[]; unit: string; label: string }) {
    const [minute, setMinute] = useState(0);
    const frame = useRef(0);

    useEffect(() => {
        const read = () => {
            frame.current = 0;
            const line = 110; // juste sous la règle
            let now = 0;
            for (const { id, start, length } of PARTS) {
                const box = document.getElementById(id)?.getBoundingClientRect();
                if (!box || box.top > line) break;
                now = start + Math.min(1, (line - box.top) / box.height) * length;
            }
            setMinute(Math.round(now));
        };
        const queue = () => {
            if (!frame.current) frame.current = requestAnimationFrame(read);
        };
        read();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
        return () => {
            cancelAnimationFrame(frame.current);
            frame.current = 0;
            window.removeEventListener("scroll", queue);
            window.removeEventListener("resize", queue);
        };
    }, []);

    return (
        <nav className="fo-ruler" aria-label={label}>
            <div className="fo-wrap" style={{ "--minute": minute } as React.CSSProperties}>
                <ol>
                    {PARTS.map(({ id, start, length, tone, Icon }, index) => (
                        <li key={id} className={tone}>
                            <a href={`#${id}`} aria-current={minute > start && minute <= start + length ? "true" : undefined}>
                                <Icon aria-hidden size={18} /> <span>{names[index]}</span>
                            </a>
                        </li>
                    ))}
                </ol>
                <span className="fo-cursor" aria-hidden><b>{minute} {unit}</b></span>
            </div>
        </nav>
    );
}

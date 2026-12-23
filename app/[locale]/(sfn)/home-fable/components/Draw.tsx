"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Headphones, MessagesSquare, PenLine, Shuffle } from "lucide-react";
import type { HomeCopy } from "../copy";

const ICONS = [MessagesSquare, Headphones, PenLine];

/**
 * Le tirage du Premium, en petit : un examen blanc est composé avec un sujet par épreuve.
 * Le premier tirage est fixe (rendu identique côté serveur) ; le bouton en compose un autre, sans reprendre un sujet déjà sorti.
 */
export function Draw({ copy }: { copy: HomeCopy["plans"]["draw"] }) {
    const used = useRef(copy.pools.map(() => new Set<number>([0])));
    const [picks, setPicks] = useState<number[]>(() => copy.pools.map(() => 0));
    const [count, setCount] = useState(0);

    const deal = () => {
        const next = copy.pools.map((pool, part) => {
            const done = used.current[part];
            if (done.size >= pool.length) done.clear();
            const choices = pool.map((_, i) => i).filter((i) => !done.has(i) && i !== picks[part]);
            const index = choices[Math.floor(Math.random() * choices.length)];
            done.add(index);
            return index;
        });
        setPicks(next);
        setCount((value) => value + 1);
    };

    return (
        <div className="hf-screen hf-draw">
            <p className="hf-screen-label">{copy.label}</p>
            <ul aria-live="polite">
                {copy.pools.map((pool, part) => {
                    const Icon = ICONS[part];
                    const [label, image] = pool[picks[part]];
                    return (
                        <li key={`${part}-${count}`} className={count > 0 ? "is-dealt" : undefined} style={{ "--hf-i": part } as React.CSSProperties}>
                            <span className="hf-draw-face">
                                <Image src={`/images/fide/lessons/${image}.webp`} alt="" width={300} height={300} sizes="120px" />
                            </span>
                            <span className="hf-draw-part">
                                <Icon size={15} aria-hidden />
                                {copy.parts[part]}
                            </span>
                            <b lang="fr">{label}</b>
                        </li>
                    );
                })}
            </ul>
            <div className="hf-draw-foot">
                <button type="button" onClick={deal}>
                    <Shuffle size={17} aria-hidden />
                    {copy.button}
                </button>
                <small>{copy.note}</small>
            </div>
        </div>
    );
}

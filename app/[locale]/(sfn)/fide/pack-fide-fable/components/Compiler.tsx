"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Headphones, MessagesSquare, PenLine, Shuffle } from "lucide-react";
import type { PackCopy } from "../copy";

const ICONS = [MessagesSquare, Headphones, PenLine];
// Les épreuves de chaque format : complet, oral seul, écrit seul.
const FORMATS = [[0, 1, 2], [0, 1], [2]];

type Pick = { index: number; seen: boolean };

/**
 * Le tirage : un examen est composé pour l'élève, avec des sujets qu'il n'a pas encore faits.
 * Les cartes restent cachées jusqu'au tirage ; quand tous les sujets d'une épreuve sont passés, la mention « déjà vu » apparaît.
 */
export function Compiler({ copy }: { copy: PackCopy["draw"] }) {
    const root = useRef<HTMLDivElement>(null);
    const used = useRef(copy.pools.map(() => new Set<number>()));
    const [format, setFormat] = useState(0);
    const [draw, setDraw] = useState(0);
    const [picks, setPicks] = useState<Pick[]>(() => copy.pools.map(() => ({ index: 0, seen: false })));

    // Le tirage se calcule hors de setState : il note les sujets sortis, et ne doit donc tourner qu'une fois.
    const deal = () => {
        const next = copy.pools.map((pool, part) => {
            const done = used.current[part];
            const all = pool.map((_, i) => i);
            const fresh = all.filter((i) => !done.has(i));
            const seen = fresh.length === 0;
            const choices = seen ? all.filter((i) => i !== picks[part].index) : fresh;
            const index = choices[Math.floor(Math.random() * choices.length)];
            done.add(index);
            return { index, seen };
        });
        setPicks(next);
        setDraw((count) => count + 1);
    };

    // Premier tirage quand le bloc arrive à l'écran.
    useEffect(() => {
        const node = root.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                window.setTimeout(deal, 350);
            },
            { threshold: 0.55 },
        );
        observer.observe(node);
        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const parts = FORMATS[format];

    return (
        <div className="pk-screen pk-draw" ref={root}>
            <div className="pk-draw-head">
                <b>{copy.label}</b>
                <div className="pk-draw-formats" role="group" aria-label={copy.formatAria}>
                    {copy.formats.map((name, i) => (
                        <button key={name} type="button" aria-pressed={format === i} onClick={() => setFormat(i)}>
                            {name}
                        </button>
                    ))}
                </div>
            </div>

            <ul className={`pk-draw-cards has-${parts.length}`} aria-live="polite">
                {parts.map((part, order) => {
                    const Icon = ICONS[part];
                    const [label, image] = copy.pools[part][picks[part].index];
                    return (
                        <li key={`${part}-${draw}`} className={draw > 0 ? "is-dealt" : undefined} style={{ "--pk-i": order } as React.CSSProperties}>
                            <span className="pk-draw-part">
                                <Icon size={17} aria-hidden />
                                {copy.parts[part]}
                            </span>
                            <span className="pk-draw-face">{draw > 0 ? <Image src={`/images/fide/lessons/${image}.webp`} alt="" width={300} height={300} sizes="160px" /> : <i aria-hidden>?</i>}</span>
                            <b lang="fr">{draw > 0 ? label : copy.hidden}</b>
                            {draw > 0 && <small className={picks[part].seen ? "is-seen" : undefined}>{picks[part].seen ? copy.seen : copy.fresh}</small>}
                        </li>
                    );
                })}
            </ul>

            <div className="pk-draw-foot">
                <button type="button" className="pk-btn is-main" onClick={deal}>
                    <Shuffle size={19} aria-hidden />
                    {draw > 0 ? copy.again : copy.button}
                </button>
                <p>
                    <b>
                        {copy.formats[format]} · {copy.durations[format]}
                    </b>
                    {copy.note}
                </p>
            </div>
        </div>
    );
}

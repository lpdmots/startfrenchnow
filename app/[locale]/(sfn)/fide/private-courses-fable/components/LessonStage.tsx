"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CheckCircle2, Clock3, MessageCircle, Pause, Play, Target } from "lucide-react";
import { BEATS, type BeatKey, type Piece } from "../copy";
import { ART } from "./art";

const ICONS = { plan: Target, scenarios: MessageCircle, feedback: CheckCircle2, flexible: Clock3 } as const;
/** Le temps de lire deux répliques avant de passer au moment suivant. */
const BEAT_MS = 7000;

type Labels = { stage: string; teacher: string; student: string; pause: string; resume: string };
type Card = { key: BeatKey; title: string; text: string };

function Say({ pieces }: { pieces: Piece[] }) {
    return <>{pieces.map((piece, i) => (typeof piece === "string" ? piece : <mark key={i}>{piece.m}</mark>))}</>;
}

/**
 * La scène d'ouverture : un cours privé en quatre moments. Chaque onglet reprend un atout des cours
 * (plan, scénarios, correction, horaires) et le montre par deux répliques entre le prof et l'élève.
 */
export function LessonStage({ cards, labels, imageAlt, showGloss }: { cards: Card[]; labels: Labels; imageAlt: string; showGloss: boolean }) {
    const [active, setActive] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [held, setHeld] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);

    // Le dialogue n'avance que si la scène est à l'écran, que personne ne la survole et que le mouvement est permis.
    useEffect(() => {
        if (!playing || held) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const node = root.current;
        if (!node) return;
        let timer: number | undefined;
        const observer = new IntersectionObserver(
            ([entry]) => {
                window.clearInterval(timer);
                if (entry.isIntersecting) timer = window.setInterval(() => setActive((current) => (current + 1) % BEATS.length), BEAT_MS);
            },
            { threshold: 0.4 },
        );
        observer.observe(node);
        return () => {
            observer.disconnect();
            window.clearInterval(timer);
        };
    }, [playing, held]);

    const choose = (index: number) => {
        setActive(index);
        setPlaying(false);
    };
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!move) return;
        event.preventDefault();
        const next = (active + move + BEATS.length) % BEATS.length;
        choose(next);
        tabs.current[next]?.focus();
    };

    return (
        <div
            ref={root}
            className="pc-stage"
            data-playing={playing && !held ? "" : undefined}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
        >
            <div className="pc-stage-tabs" role="tablist" aria-label={labels.stage} onKeyDown={onKeyDown}>
                {cards.map((card, index) => {
                    const Icon = ICONS[card.key];
                    return (
                        <button
                            key={card.key}
                            ref={(node) => {
                                tabs.current[index] = node;
                            }}
                            type="button"
                            role="tab"
                            id={`pc-tab-${card.key}`}
                            aria-selected={index === active}
                            aria-controls={`pc-beat-${card.key}`}
                            tabIndex={index === active ? 0 : -1}
                            onClick={() => choose(index)}
                        >
                            <Icon size={20} aria-hidden />
                            <span>{card.title}</span>
                        </button>
                    );
                })}
            </div>

            <div className="pc-stage-beats">
                {BEATS.map((beat, index) => (
                    // Les quatre moments occupent la même case : la scène garde sa hauteur, seul le moment choisi se voit.
                    <div key={beat.key} className="pc-beat" role="tabpanel" id={`pc-beat-${beat.key}`} aria-labelledby={`pc-tab-${beat.key}`} data-on={index === active ? "" : undefined}>
                        <p className="pc-beat-text">{cards[index].text}</p>
                        <ul className="pc-talk">
                            {beat.lines.map((line, i) => (
                                <li key={i} className={`pc-bubble is-${line.who}`}>
                                    <small>{line.who === "teacher" ? labels.teacher : labels.student}</small>
                                    <p lang="fr">
                                        <Say pieces={line.say} />
                                    </p>
                                    {showGloss && <i>{line.gloss}</i>}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <Image className="pc-stage-art" src={ART.lesson.src} width={ART.lesson.width} height={ART.lesson.height} alt={imageAlt} sizes="(min-width: 1040px) 600px, 95vw" priority />

            <button type="button" className="pc-stage-toggle" onClick={() => setPlaying(!playing)} aria-label={playing ? labels.pause : labels.resume}>
                {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            </button>
        </div>
    );
}

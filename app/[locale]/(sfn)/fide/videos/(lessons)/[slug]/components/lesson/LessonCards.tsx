"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import urlFor from "@/app/lib/urlFor";
import type { FideWord, LessonLang } from "@/app/types/fide/lesson";
import { useLessonAudio } from "./LessonAudio";
import { PartHead } from "./LessonPart";
import { nb, UI } from "./lessonUtils";

// Cartes : recto en anglais ; un clic retourne la carte et lit l'audio du prof ;
// un second clic sur la carte retournée passe à la suivante.
export function LessonCards({ words, shuffle, lang }: { words: FideWord[]; shuffle?: boolean; lang: LessonLang }) {
    const t = UI[lang];
    const { play, stop } = useLessonAudio();
    const [order, setOrder] = useState<FideWord[]>(words);
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const cardRef = useRef<HTMLDivElement | null>(null);
    const flipTimer = useRef<number | null>(null);
    const focusNext = useRef(false);

    // Mélange seulement dans le navigateur (évite un écart avec le rendu serveur)
    useEffect(() => {
        if (!shuffle) return setOrder(words);
        const a = words.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        setOrder(a);
    }, [words, shuffle]);

    useEffect(
        () => () => {
            if (flipTimer.current) window.clearTimeout(flipTimer.current);
        },
        [],
    );

    useEffect(() => {
        if (focusNext.current) {
            focusNext.current = false;
            cardRef.current?.focus({ preventScroll: true });
        }
    }, [index]);

    if (!order.length) return null;
    const word = order[Math.min(index, order.length - 1)];
    const audioId = `card-${word._key}`;

    const flip = () => {
        if (flipped) return;
        setFlipped(true);
        if (flipTimer.current) window.clearTimeout(flipTimer.current);
        flipTimer.current = window.setTimeout(() => {
            if (cardRef.current?.offsetWidth) play(word.audio, audioId);
        }, 300);
    };
    const goTo = (i: number, focus = false) => {
        if (flipTimer.current) window.clearTimeout(flipTimer.current);
        stop();
        setFlipped(false);
        focusNext.current = focus;
        setIndex((i + order.length) % order.length);
    };
    const tap = () => (flipped ? goTo(index + 1, true) : flip());

    return (
        <section className="fl-sec fl-c-green" id="cartes" aria-labelledby="fl-h-cartes">
            <PartHead headingId="fl-h-cartes" title={t.cardsTitle} />
            <p>{t.cardsHelp}</p>
            <div className="fl-deck">
                <div
                    ref={cardRef}
                    className={`fl-card${flipped ? " fl-flip" : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-label={flipped ? `${word.fr}. ${t.tapNext}` : t.cardAria(word.en)}
                    onClick={tap}
                    onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            tap();
                        }
                    }}
                >
                    {/* key : la carte suivante arrive côté anglais, sans laisser voir sa réponse pendant le retour */}
                    <div className="fl-card-in" key={word._key}>
                        <div className="fl-face fl-front" aria-hidden={flipped}>
                            <div className="fl-lab">
                                <span>{t.cardOf(index + 1, order.length)}</span>
                                <span>English</span>
                            </div>
                            <div className="fl-mid">
                                {word.image?.asset && <Image src={urlFor(word.image).width(200).height(140).fit("crop").url()} width={100} height={70} alt="" />}
                                <div className="fl-big" lang="en">
                                    {word.en}
                                </div>
                            </div>
                            <div className="fl-sub">{t.sayIt}</div>
                        </div>
                        <div className="fl-face fl-back" aria-hidden={!flipped}>
                            <div className="fl-lab">
                                <span>{t.cardOf(index + 1, order.length)}</span>
                                <span>{t.french}</span>
                            </div>
                            <div className="fl-mid">
                                <div className="fl-big" lang="fr">
                                    {nb(word.fr)}
                                </div>
                                {word.audioReadsExample && word.example && (
                                    <div className="fl-bex" lang="fr">
                                        {nb(word.example)}
                                    </div>
                                )}
                            </div>
                            <div className="fl-foot">
                                <span>{t.tapNext}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="fl-deck-nav">
                    <button
                        type="button"
                        className="fl-btn fl-btn-line fl-btn-square"
                        aria-label={t.prevCard}
                        disabled={index === 0}
                        onClick={() => goTo(index - 1)}
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>
                    <button type="button" className="fl-btn fl-flip-btn" onClick={() => (flipped && word.audio ? play(word.audio, audioId) : tap())}>
                        {flipped ? (word.audio ? t.listenAgain : t.nextCard) : t.flip}
                    </button>
                    <button
                        type="button"
                        className="fl-btn fl-btn-line fl-btn-square"
                        aria-label={t.nextCard}
                        disabled={index === order.length - 1}
                        onClick={() => goTo(index + 1)}
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </button>
                </div>
            </div>
            <p className="fl-card-note">{t.cardsNote}</p>
        </section>
    );
}

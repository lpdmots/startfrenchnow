"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Lightbulb, Play, RotateCw, Volume2, X } from "lucide-react";
import type { PackCopy } from "../copy";

const TONES = ["yellow", "blue", "purple", "mint"] as const;

/** Une page de leçon en petit : les quatre parties s'ouvrent, l'exercice se corrige, la carte se retourne. */
export function LessonPreview({ copy }: { copy: PackCopy["lesson"] }) {
    const [tab, setTab] = useState(1);
    const [choice, setChoice] = useState<number | null>(null);
    const [flipped, setFlipped] = useState(false);
    const exercise = copy.exercise;
    const right = choice === exercise.answer;

    return (
        <div className={`pk-screen pk-lesson is-${TONES[tab]}`}>
            <div className="pk-lesson-head">
                <span className="pk-lesson-thumb" aria-hidden>
                    <Image src="/images/fide/lessons/la-poste-2.webp" alt="" width={714} height={800} sizes="96px" />
                    <i>
                        <Play size={13} />
                    </i>
                </span>
                <p>
                    <small>{copy.label}</small>
                    <b>{copy.title}</b>
                </p>
                <span className="pk-lesson-meta">
                    {copy.level} · {copy.duration}
                </span>
            </div>

            <div className="pk-tabs" role="tablist">
                {copy.tabs.map((name, i) => (
                    <button key={name} type="button" role="tab" id={`pk-tab-${i}`} aria-selected={tab === i} aria-controls="pk-tabpanel" className={`is-${TONES[i]}`} onClick={() => setTab(i)}>
                        {name}
                    </button>
                ))}
            </div>

            <div className="pk-tabpanel" role="tabpanel" id="pk-tabpanel" aria-labelledby={`pk-tab-${tab}`}>
                {tab === 0 && (
                    <div className="pk-fiche">
                        <b>{copy.summaryTitle}</b>
                        <ul lang="fr">
                            {copy.summary.map((line) => (
                                <li key={line}>{line}</li>
                            ))}
                        </ul>
                        <p>
                            <Lightbulb size={18} aria-hidden />
                            {copy.summaryNote}
                        </p>
                    </div>
                )}

                {tab === 1 && (
                    <ul className="pk-words">
                        {copy.words.map(([word, translation]) => (
                            <li key={word}>
                                <span aria-hidden>
                                    <Volume2 size={18} />
                                </span>
                                <b lang="fr">{word}</b>
                                <small>{translation}</small>
                            </li>
                        ))}
                    </ul>
                )}

                {tab === 2 && (
                    <div className="pk-exo">
                        <small>{exercise.task}</small>
                        <p lang="fr">
                            {exercise.before} <span className={choice === null ? undefined : right ? "is-right" : "is-wrong"}>{choice === null ? "" : exercise.options[choice]}</span> {exercise.after}
                        </p>
                        <div>
                            {exercise.options.map((option, i) => (
                                <button key={option} type="button" lang="fr" aria-pressed={choice === i} onClick={() => setChoice(i)}>
                                    {option}
                                </button>
                            ))}
                        </div>
                        <p className={`pk-exo-result${choice === null ? "" : right ? " is-right" : " is-wrong"}`} role="status">
                            {choice !== null && (
                                <>
                                    {right ? <Check size={16} strokeWidth={3} aria-hidden /> : <X size={16} strokeWidth={3} aria-hidden />}
                                    {right ? exercise.right : exercise.wrong}
                                </>
                            )}
                        </p>
                    </div>
                )}

                {tab === 3 && (
                    <div className="pk-flip-zone">
                        <button type="button" className={`pk-flip${flipped ? " is-flipped" : ""}`} onClick={() => setFlipped((value) => !value)} aria-live="polite">
                            <span className="pk-flip-front" aria-hidden={flipped}>
                                <b lang="fr">{copy.card.front}</b>
                                <RotateCw size={18} aria-hidden />
                            </span>
                            <span className="pk-flip-back" aria-hidden={!flipped}>
                                <b>{copy.card.back}</b>
                                <em lang="fr">{copy.card.example}</em>
                            </span>
                        </button>
                        <small>{copy.card.hint}</small>
                    </div>
                )}
            </div>
        </div>
    );
}

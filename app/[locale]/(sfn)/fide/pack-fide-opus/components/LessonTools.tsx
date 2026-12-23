"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { fill, type PackCopy } from "../copy";
import { Title } from "./ui";

/** Trois morceaux d'une vraie page de leçon, à essayer. */
export function LessonTools({ copy }: { copy: PackCopy["tools"] }) {
    const [flipped, setFlipped] = useState(false);
    const [answer, setAnswer] = useState<number | null>(null);
    const right = answer === 0;
    return (
        <section className="pfo-wrap pfo-tools">
            <div className="pfo-tools-head">
                <Title>{copy.title}</Title>
                <p className="pfo-lead">{copy.lead}</p>
            </div>
            <div className="pfo-tools-grid">
                <article className="is-yellow">
                    <h3>{copy.summary}</h3>
                    <p>{copy.summaryText}</p>
                    <ol className="pfo-chapters">
                        {copy.chapters.map(([time, title], index) => (
                            <li key={time} className={index === 1 ? "is-on" : undefined}>
                                <span>{time}</span>
                                {title}
                            </li>
                        ))}
                    </ol>
                </article>
                <article className="is-mint">
                    <h3>{copy.card}</h3>
                    <p>{copy.cardText}</p>
                    <button type="button" className="pfo-card" data-flipped={flipped} onClick={() => setFlipped(!flipped)} aria-label={`${copy.flip} : ${flipped ? copy.back : copy.front}`}>
                        <span className="pfo-card-inner">
                            <span className="pfo-card-front">
                                {copy.front}
                                <small>
                                    <RotateCcw aria-hidden size={16} /> {copy.flip}
                                </small>
                            </span>
                            <span className="pfo-card-back" lang="fr">
                                {copy.back}
                                <small>{copy.example}</small>
                            </span>
                        </span>
                    </button>
                </article>
                <article className="is-purple">
                    <h3>{copy.exercise}</h3>
                    <p>{copy.exerciseText}</p>
                    <p className="pfo-sentence" lang="fr">
                        {copy.sentence[0]}
                        <u data-state={answer === null ? "empty" : right ? "right" : "wrong"}>{answer === null ? "……" : copy.options[answer]}</u> {copy.sentence[1]}
                    </p>
                    <div className="pfo-options" lang="fr">
                        {copy.options.map((option, index) => (
                            <button key={option} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>
                                {option}
                            </button>
                        ))}
                    </div>
                    <p className="pfo-feedback" role="status" data-state={answer === null ? undefined : right ? "right" : "wrong"}>
                        {answer === null ? null : (
                            <>
                                {right ? <Check aria-hidden size={18} strokeWidth={3} /> : <X aria-hidden size={18} strokeWidth={3} />}
                                {fill(right ? copy.right : copy.wrong)}
                            </>
                        )}
                    </p>
                </article>
            </div>
        </section>
    );
}

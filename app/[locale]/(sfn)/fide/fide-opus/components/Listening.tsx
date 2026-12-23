"use client";

import { useState } from "react";
import Image from "next/image";
import { Headphones, Mic } from "lucide-react";
import { nbsp, type FideCopy } from "../copy";
import { Circled } from "./Circled";

const IMAGES = ["la-poste-2", "la-banque", "la-voiture-et-problemes"];
const LEVELS = ["a1", "a2", "b1"] as const;

/** Une question de l'épreuve « Comprendre », telle qu'elle change d'un niveau à l'autre. */
export function Listening({ copy, title, formats }: { copy: FideCopy["listening"]; title: string; formats: React.ReactNode[] }) {
    const [level, setLevel] = useState(0);
    const key = LEVELS[level];
    return (
        <div className="fo-sheet fo-question">
            <div className="fo-tabs" role="group" aria-label={title}>
                {LEVELS.map((name, index) => (
                    <button key={name} type="button" aria-pressed={index === level} onClick={() => setLevel(index)}>{name.toUpperCase()}</button>
                ))}
            </div>
            <div className="fo-question-body" aria-live="polite">
                <p className="fo-heard">
                    <Headphones aria-hidden size={26} />
                    <span><small>{copy.heard}</small><span lang="fr">{nbsp(`« ${copy.lines[key]} »`)}</span></span>
                </p>
                {key === "b1" ? (
                    <div className="fo-spoken">
                        <p lang="fr">{nbsp(copy.question)}</p>
                        <p className="fo-heard is-mine">
                            <Mic aria-hidden size={26} />
                            <span><small>{copy.youAnswer}</small><span lang="fr">{nbsp(`« ${copy.answer} »`)}</span></span>
                        </p>
                    </div>
                ) : (
                    <figure>
                        <figcaption>{copy.choose}</figcaption>
                        <ul>
                            {IMAGES.map((image, index) => (
                                <li key={image}>
                                    {index === 1 ? <Circled className="is-image" key={key}><Image src={`/images/fide/lessons/${image}.webp`} alt={copy.images[index]} width={400} height={400} sizes="200px" /></Circled> : <Image src={`/images/fide/lessons/${image}.webp`} alt={copy.images[index]} width={400} height={400} sizes="200px" />}
                                </li>
                            ))}
                        </ul>
                    </figure>
                )}
                <p className="fo-format">{formats[level]}</p>
            </div>
        </div>
    );
}

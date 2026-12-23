"use client";

import { useState } from "react";
import Image from "next/image";
import { nbsp, type FideCopy } from "../copy";

type Props = { copy: FideCopy["levels"]; levels: { name: string; text: string }[] };

/** Une situation du quotidien, dite au niveau A1, A2 puis B1. */
export function Levels({ copy, levels }: Props) {
    const [current, setCurrent] = useState(0);
    const situation = copy.situations[current];
    return (
        <div className="fo-levels">
            <div className="fo-levels-pick" role="group" aria-label={copy.pick}>
                {copy.situations.map(({ key, label, image }, index) => (
                    <button key={key} type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>
                        <span><Image src={`/images/fide/lessons/${image}.webp`} alt="" width={300} height={300} sizes="200px" /></span>
                        {label}
                    </button>
                ))}
            </div>
            <ol key={situation.key} aria-live="polite">
                {situation.lines.map(([line, translation], index) => (
                    <li key={line} style={{ "--step": index } as React.CSSProperties}>
                        <div>
                            <b>{levels[index].name}</b>
                            <p>{levels[index].text}</p>
                        </div>
                        <blockquote>
                            <p lang="fr">{nbsp(`« ${line} »`)}</p>
                            {translation ? <small>{translation}</small> : null}
                        </blockquote>
                    </li>
                ))}
            </ol>
        </div>
    );
}

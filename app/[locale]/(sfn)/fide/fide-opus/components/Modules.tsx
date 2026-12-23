"use client";

import { useState } from "react";
import type { FideCopy } from "../copy";

/** Les six livrets de l'épreuve écrite : 1 à 3 ou 4 à 6, selon le niveau visé. */
export function Modules({ copy }: { copy: FideCopy["writing"] }) {
    const [path, setPath] = useState(0);
    return (
        <div className="fo-modules">
            <div className="fo-tabs" role="group" aria-label={copy.pick}>
                {copy.paths.map((name, index) => (
                    <button key={name} type="button" aria-pressed={index === path} onClick={() => setPath(index)}>{name}</button>
                ))}
            </div>
            <ol>
                {[1, 2, 3, 4, 5, 6].map((number) => (
                    <li key={number} data-on={Math.floor((number - 1) / 3) === path || undefined}>
                        <span className="sr-only">{copy.module} </span><b>{number}</b>
                        <span>{copy.read}</span><span>{copy.write}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}

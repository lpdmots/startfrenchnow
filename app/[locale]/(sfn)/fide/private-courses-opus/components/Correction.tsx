"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import type { Copy } from "../copy";

type Mistake = { wrong: string; right: string; why: keyof Copy["lesson"]["why"] };
// La réponse reste en français dans les deux langues : c'est l'exercice.
const ANSWER: (string | Mistake)[] = [
    "Je vois un homme devant sa machine à laver. La machine est ",
    { wrong: "cassé", right: "cassée", why: "agreement" },
    ". Il est inquiet ",
    { wrong: "parce que il", right: "parce qu'il", why: "elision" },
    " y a ",
    { wrong: "beaucoup de l'eau", right: "beaucoup d'eau", why: "quantity" },
    " par terre. Je pense qu'il va téléphoner ",
    { wrong: "le réparateur", right: "au réparateur", why: "to" },
    ".",
];
const MISTAKES = ANSWER.filter((part): part is Mistake => typeof part !== "string");

export function Correction({ copy }: { copy: Copy["lesson"] }) {
    const [open, setOpen] = useState<string[]>(["agreement"]);
    const last = MISTAKES.find(({ why }) => why === open[open.length - 1]);
    const done = open.length === MISTAKES.length;

    return (
        <div className="cpo-correction">
            <p className="cpo-answer" lang="fr">
                {ANSWER.map((part) =>
                    typeof part === "string" ? (
                        part
                    ) : open.includes(part.why) ? (
                        <span key={part.why} className="cpo-fixed">
                            <del>{part.wrong}</del> <ins>{part.right}</ins>
                        </span>
                    ) : (
                        <button key={part.why} type="button" onClick={() => setOpen([...open, part.why])}>
                            {part.wrong}
                        </button>
                    ),
                )}
            </p>
            <div className="cpo-correction-foot">
                <p aria-live="polite">
                    {last ? (
                        <>
                            <Check aria-hidden size={20} strokeWidth={3} /> {copy.why[last.why]}
                        </>
                    ) : null}
                </p>
                <button type="button" onClick={() => setOpen(done ? [] : [...open, ...MISTAKES.map(({ why }) => why).filter((why) => !open.includes(why))])}>
                    {done ? <RotateCcw aria-hidden size={18} /> : null}
                    {done ? copy.again : copy.all}
                </button>
            </div>
        </div>
    );
}

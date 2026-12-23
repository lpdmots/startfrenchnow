"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { demoContent, type OpusCopy } from "../../copy";
import { DemoFrame, Verdict } from "./DemoFrame";

const content = demoContent.reading;

/** « de 8 h à 16 h », « 8h-16h », « 8:00 à 16:00 »… mais pas les horaires de la semaine (18 h). */
export const isSaturdayAnswer = (answer: string) => {
    const hours = (answer.replace(/[:.]00/g, "").match(/\d+/g) ?? []).map(Number);
    return hours.length === 2 && hours[0] === 8 && hours[1] === 16;
};

export function ReadingDemo({ copy }: { copy: OpusCopy["demo"] }) {
    const text = copy.reading;
    const [answer, setAnswer] = useState("");
    const [result, setResult] = useState<boolean | null>(null);

    const check = (event: FormEvent) => {
        event.preventDefault();
        setResult(isSaturdayAnswer(answer));
    };

    return (
        <DemoFrame
            title={text.title}
            part={text.part}
            left={
                <>
                    <div className="mxo-situation">
                        <Image src={content.image} alt="" width={1536} height={1024} sizes="220px" />
                        <p>{text.situation}</p>
                    </div>
                    <div className="mxo-document" lang="fr">
                        <h4>{content.title}</h4>
                        <p>
                            {content.before}
                            <span className={result ? "mxo-found" : undefined}>{content.key}</span>
                            {content.after}
                        </p>
                        <p>{content.more}</p>
                    </div>
                </>
            }
            right={
                <form onSubmit={check} className="mxo-form">
                    <label htmlFor="mxo-reading">
                        <b lang="fr">{text.question}</b>
                        <span>{text.hint}</span>
                    </label>
                    <textarea
                        id="mxo-reading"
                        lang="fr"
                        rows={3}
                        maxLength={200}
                        value={answer}
                        aria-label={`${text.field} : ${text.question}`}
                        onChange={(event) => {
                            setAnswer(event.target.value);
                            setResult(null);
                        }}
                    />
                    <button type="submit" className="mxo-button is-gold is-raised" disabled={!answer.trim()}>
                        {text.check}
                    </button>
                    {result !== null ? (
                        <Verdict ok={result}>
                            <b>{result ? text.right : text.wrong}</b>
                        </Verdict>
                    ) : null}
                </form>
            }
        />
    );
}

"use client";

import { useState } from "react";
import type { FideExercise, FideLessonResults, LessonLang } from "@/app/types/fide/lesson";
import { ExFill, ExListen, ExMatch, ExOrder, ExTrueFalse } from "./LessonExerciseKinds";
import { ICONS, PartHead } from "./LessonPart";
import { nb, percent, pick, UI } from "./lessonUtils";

/** Faits et moyenne des meilleurs scores des exercices faits (comme dans la maquette). */
export function summarizeResults(exercises: FideExercise[], results: FideLessonResults) {
    const scores = exercises.map((ex) => results[ex._key]).filter((s): s is number => typeof s === "number");
    return {
        done: scores.length,
        total: exercises.length,
        best: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
    };
}

function ExerciseCard({ ex, lang, best, onResult, seek }: { ex: FideExercise; lang: LessonLang; best?: number; onResult: (key: string, score: number) => void; seek: (seconds: number) => void }) {
    const t = UI[lang];
    const [attempt, setAttempt] = useState(0);
    const [finished, setFinished] = useState(false);
    const onDone = (score: number) => {
        setFinished(true);
        onResult(ex._key, score);
    };
    const props = { lang, onDone, seek };

    return (
        <article className="fl-sheet fl-ex">
            <div className="fl-sheet-head">
                <span className="fl-badge">{ICONS[ex._type]}</span>
                <div>
                    <h3>{nb(pick(ex, "instruction", lang))}</h3>
                    <div className="fl-ex-meta">
                        <span>{t.kinds[ex._type]}</span>
                        {typeof best === "number" && (
                            <span>
                                {t.bestShort} {percent(best, lang)}
                            </span>
                        )}
                    </div>
                </div>
                {finished && (
                    <button
                        type="button"
                        className="fl-link fl-redo"
                        onClick={() => {
                            setAttempt((a) => a + 1);
                            setFinished(false);
                        }}
                    >
                        {t.redo}
                    </button>
                )}
            </div>
            <div className="fl-sheet-body" key={attempt}>
                {ex._type === "fideExListen" ? (
                    <ExListen ex={ex} {...props} />
                ) : ex._type === "fideExFill" ? (
                    <ExFill ex={ex} {...props} />
                ) : ex._type === "fideExOrder" ? (
                    <ExOrder ex={ex} {...props} />
                ) : ex._type === "fideExMatch" ? (
                    <ExMatch ex={ex} {...props} />
                ) : ex._type === "fideExTrueFalse" ? (
                    <ExTrueFalse ex={ex} {...props} />
                ) : null}
            </div>
        </article>
    );
}

export function LessonExercises({
    exercises,
    lang,
    results,
    canSave,
    onResult,
    seek,
}: {
    exercises: FideExercise[];
    lang: LessonLang;
    results: FideLessonResults;
    canSave: boolean;
    onResult: (key: string, score: number) => void;
    seek: (seconds: number) => void;
}) {
    const t = UI[lang];
    const { done, total, best } = summarizeResults(exercises, results);
    return (
        <section className="fl-sec fl-c-purple" id="exercices" aria-labelledby="fl-h-ex">
            <PartHead part="exercices" headingId="fl-h-ex" title={t.exercisesTitle} help={canSave ? t.exercisesHelp : `${t.exercisesHelp} ${t.notSaved}`}>
                <p className="fl-score" aria-live="polite">
                    <span>
                        {t.done} <b>{`${done}/${total}`}</b>
                    </span>{" "}
                    {best !== null && (
                        <span>
                            {t.best} <b>{percent(best, lang)}</b>
                        </span>
                    )}
                </p>
            </PartHead>
            {exercises.map((ex) => (
                <ExerciseCard key={ex._key} ex={ex} lang={lang} best={results[ex._key]} onResult={onResult} seek={seek} />
            ))}
        </section>
    );
}

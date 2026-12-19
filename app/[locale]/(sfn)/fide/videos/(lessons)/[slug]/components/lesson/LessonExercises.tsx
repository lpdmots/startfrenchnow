"use client";
import { useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import type { FideExercise, FideLessonResults, LessonLang } from "@/app/types/fide/lesson";
import { useLessonAudio } from "./LessonAudio";
import { Arrange, Connect, Fill, OneByOne } from "./LessonExerciseKinds";
import { ICONS } from "./LessonPart";
import { percent, UI } from "./lessonUtils";

export function summarizeResults(exercises: FideExercise[], results: FideLessonResults) {
    const scores = exercises.map((ex) => results[ex._key]).filter((s): s is number => typeof s === "number");
    return {
        done: scores.length,
        total: exercises.length,
        best: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
    };
}

type Props = {
    exercises: FideExercise[];
    lang: LessonLang;
    results: FideLessonResults;
    canSave: boolean;
    onResult: (key: string, score: number) => void;
    seek: (seconds: number) => void;
    active: boolean;
    cards?: () => void;
};

function detail(ex: FideExercise, fr: boolean) {
    const count = ("items" in ex ? ex.items : "pairs" in ex ? ex.pairs : "questions" in ex ? ex.questions : [])?.length ?? 0;
    const label =
        ex._type === "fideExMatch"
            ? fr
                ? "paires"
                : "pairs"
            : ex._type === "fideExOrder"
              ? fr
                  ? "éléments"
                  : "items"
              : ex._type === "fideExFill"
                ? fr
                    ? "phrases"
                    : "sentences"
                : "questions";
    return count + " " + (count === 1 ? label.slice(0, -1) : label);
}

export function LessonExercises({ exercises, lang, results, canSave, onResult, seek, active, cards }: Props) {
    const t = UI[lang],
        fr = lang === "fr";
    const [selected, select] = useState(0);
    const [attempts, reset] = useState<Record<string, number>>({});
    const [scores, setScores] = useState<FideLessonResults>({});
    const { stop, videoRef } = useLessonAudio();
    const ref = useRef<HTMLElement>(null);
    const { done, total, best } = summarizeResults(exercises, results);
    const jump = () =>
        requestAnimationFrame(() => {
            const section = ref.current;
            if (!section) return;
            if (section.getBoundingClientRect().top < 65) section.scrollIntoView({ block: "start" });
            section.querySelector<HTMLElement>(".fp-paper:not([hidden])")?.focus({ preventScroll: true });
        });
    function choose(i: number) {
        stop();
        videoRef?.current?.pause();
        select(i);
        jump();
    }
    const labels = exercises.map((ex) => {
        const kind = t.kinds[ex._type];
        const same = exercises.filter((e) => e._type === ex._type);
        return same.length > 1 ? kind + " " + (same.indexOf(ex) + 1) : kind;
    });
    return (
        <section ref={ref} id="exercices" className="fl-sec fl-c-purple fp" aria-label={t.tabs.exercises}>
            {!canSave && <p className="fl-help">{t.notSaved}</p>}
            <div className="fp-workshop">
                <nav className="fp-syllabus" aria-label={fr ? "Choisir un exercice" : "Select an exercise"}>
                    <label className="fp-mobile-kind fp-row">
                        {ICONS[exercises[selected]._type]}
                        <select aria-label={t.exercise} value={selected} onChange={(e) => choose(Number(e.target.value))}>
                            {exercises.map((ex, i) => (
                                <option key={ex._key} value={i}>
                                    {i + 1}. {labels[i]}
                                    {results[ex._key] != null ? " · " + percent(results[ex._key], lang) : ""}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={16} />
                    </label>
                    <h2>
                        {fr ? "À vous de " : "Your "}
                        <em>{fr ? "jouer" : "turn"}</em>
                    </h2>
                    <div className="fp-meter" aria-hidden>
                        {exercises.map((ex) => (
                            <span key={ex._key} data-complete={results[ex._key] != null} />
                        ))}
                    </div>
                    <p aria-live="polite">
                        {done} / {total}{" "}
                        <span>
                            {fr ? "exercices terminés" : "exercises completed"}
                            {best != null && (
                                <span className="fp-average">
                                    {fr ? "Moyenne" : "Average"} {percent(best, lang)}
                                </span>
                            )}
                        </span>
                    </p>
                    <div className="fp-exercise-nav">
                        {exercises.map((ex, i) => {
                            const score = results[ex._key];
                            return (
                                <button
                                    type="button"
                                    className="fp-activity"
                                    key={ex._key}
                                    aria-current={i === selected ? "step" : undefined}
                                    onClick={() => choose(i)}
                                >
                                    <span className="fp-kind">{score == null ? ICONS[ex._type] : <Check size={20} />}</span>
                                    <span>
                                        {labels[i]}
                                        <small>{score == null ? detail(ex, fr) : t.bestShort + " " + percent(score, lang)}</small>
                                    </span>
                                    {selected === i && <ChevronRight size={17} />}
                                </button>
                            );
                        })}
                    </div>
                </nav>
                <div className="fp-desk">
                    {exercises.map((ex, i) => {
                        const key = ex._key,
                            score = scores[key];
                        const retry = () => {
                            reset((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
                            setScores((prev) => {
                                const next = { ...prev };
                                delete next[key];
                                return next;
                            });
                            jump();
                        };
                        const props = {
                            lang,
                            jump,
                            finish: (value: number) => {
                                setScores((prev) => ({ ...prev, [key]: value }));
                                onResult(key, value);
                            },
                        };
                        return (
                            <article className="fp-paper" key={key} tabIndex={-1} hidden={i !== selected} aria-label={labels[i]}>
                                <div key={attempts[key] ?? 0}>
                                    {ex._type === "fideExOrder" ? (
                                        <Arrange ex={ex} {...props} />
                                    ) : ex._type === "fideExMatch" ? (
                                        <Connect ex={ex} {...props} />
                                    ) : ex._type === "fideExFill" ? (
                                        <Fill ex={ex} {...props} />
                                    ) : (
                                        <OneByOne ex={ex} {...props} active={active && i === selected} seek={seek} />
                                    )}
                                </div>
                                {score != null && (
                                    <div className="fp-resultbar fp-between">
                                        <b role="status">{percent(score, lang)}</b>
                                        <button type="button" className="fp-row fp-retry" onClick={retry}>
                                            <RotateCcw size={16} />
                                            {t.redo}
                                        </button>
                                        {(i < total - 1 || cards) && (
                                            <button type="button" className="fp-action fp-row" onClick={i < total - 1 ? () => choose(i + 1) : cards}>
                                                {i < total - 1 ? (fr ? "Exercice suivant" : "Next exercise") : t.next.cartes}
                                                <ArrowRight size={18} />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </article>
                        );
                    })}
                    {cards && selected === total - 1 && scores[exercises[selected]._key] == null && (
                        <div className="fl-next">
                            <button type="button" className="fl-btn" onClick={cards}>
                                {t.next.cartes}
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

"use client";

import { useMemo, useRef, useState } from "react";
import type { FideExFill, FideExListen, FideExMatch, FideExOrder, FideExTrueFalse, LessonLang } from "@/app/types/fide/lesson";
import { SayButton } from "./LessonAudio";
import { checkBlank, nb, pick, seededShuffle, toSeconds, UI, type BlankStatus } from "./lessonUtils";

export interface ExerciseBodyProps<T> {
    ex: T;
    lang: LessonLang;
    /** Appelé une seule fois, quand toutes les questions ont une réponse (score de 0 à 1). */
    onDone: (score: number) => void;
    seek: (seconds: number) => void;
}

/* ---------- Retour après une réponse ---------- */

const IconOk = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6L9 17l-5-5" />
    </svg>
);
const IconKo = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
    </svg>
);
const IconWarn = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </svg>
);

export function Feedback({ kind, children }: { kind: "ok" | "ko" | "warn"; children: React.ReactNode }) {
    return (
        <div className={`fl-fb fl-${kind}`} role="status">
            {kind === "ok" ? <IconOk /> : kind === "warn" ? <IconWarn /> : <IconKo />}
            <div>{children}</div>
        </div>
    );
}

function useDoneOnce(onDone: (score: number) => void) {
    const sent = useRef(false);
    return (score: number) => {
        if (sent.current) return;
        sent.current = true;
        onDone(score);
    };
}

/* ---------- 1. Écouter et choisir ---------- */

export function ExListen({ ex, lang, onDone }: ExerciseBodyProps<FideExListen>) {
    const t = UI[lang];
    const questions = ex.questions ?? [];
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const done = useDoneOnce(onDone);

    const answer = (qKey: string, choiceKey: string) => {
        if (answers[qKey]) return;
        const next = { ...answers, [qKey]: choiceKey };
        setAnswers(next);
        if (questions.every((q) => next[q._key])) {
            const good = questions.filter((q) => q.choices?.find((c) => c._key === next[q._key])?.correct).length;
            done(questions.length ? good / questions.length : 0);
        }
    };

    return (
        <>
            <p className="fl-hint">{t.listenHelp}</p>
            {questions.map((q, qi) => {
                const chosen = answers[q._key];
                const inline = (q.choices ?? []).every((c) => (c.text ?? "").length <= 22);
                const ok = !!q.choices?.find((c) => c._key === chosen)?.correct;
                return (
                    <div className="fl-q" key={q._key}>
                        <SayButton audio={q.audio} id={`listen-${q._key}`} label={`${t.listen}${questions.length > 1 ? ` (${qi + 1})` : ""}`} size={24} />
                        <div className={`fl-choices${inline ? " fl-inline" : ""}`} lang="fr">
                            {(q.choices ?? []).map((c) => (
                                <button
                                    type="button"
                                    key={c._key}
                                    className={`fl-choice${chosen && c.correct ? " fl-ok" : ""}${chosen === c._key && !c.correct ? " fl-ko" : ""}`}
                                    disabled={!!chosen}
                                    onClick={() => answer(q._key, c._key)}
                                >
                                    {nb(c.text)}
                                    {chosen && c.correct && <IconOk />}
                                    {chosen === c._key && !c.correct && <IconKo />}
                                </button>
                            ))}
                        </div>
                        {chosen && (
                            <Feedback kind={ok ? "ok" : "ko"}>
                                <div>
                                    <b>{ok ? t.bravo : t.notQuite}</b> {nb(pick(q, "explanation", lang))}
                                </div>
                            </Feedback>
                        )}
                    </div>
                );
            })}
        </>
    );
}

/* ---------- 2. Compléter ---------- */

export function ExFill({ ex, lang, onDone }: ExerciseBodyProps<FideExFill>) {
    const t = UI[lang];
    const questions = ex.questions ?? [];
    const [values, setValues] = useState<Record<string, string>>({});
    const [checked, setChecked] = useState<Record<string, { status: BlankStatus; answer: string }> | null>(null);
    const [missing, setMissing] = useState(false);
    const done = useDoneOnce(onDone);
    // Une seule largeur pour toutes les cases de l'exercice, assez grande pour la réponse la plus longue :
    // une case plus étroite que les autres donnait un indice.
    const longest = Math.max(0, ...questions.flatMap((q) => (q.answers ?? []).map((a) => a.length)));
    const inputWidth = `${Math.min(16, Math.max(9.5, longest * 0.62 + 1.6)).toFixed(1)}em`;

    const check = () => {
        const results = Object.fromEntries(questions.map((q) => [q._key, checkBlank(values[q._key] || "", q.answers ?? [])]));
        if (Object.values(results).some((r) => r.status === "empty")) {
            setMissing(true);
            return;
        }
        setMissing(false);
        setChecked(results);
        const good = Object.values(results).filter((r) => r.status === "ok" || r.status === "warn").length;
        done(questions.length ? good / questions.length : 0);
    };

    return (
        <>
            <ol className={`fl-fill${questions.length > 1 ? "" : " fl-one"}`}>
                {questions.map((q, i) => {
                    const [before, after] = (q.sentence || "___").split("___");
                    const result = checked?.[q._key];
                    // « l'___ » : le dernier mot reste collé à la case (pas de « l' » seul en fin de ligne)
                    const elided = /[A-Za-zÀ-ÿ]+['’]$/.exec(before);
                    const input = (
                        <input
                            className={`${elided ? "fl-after-apos" : ""}${result ? ` fl-${result.status}` : ""}`}
                            style={{ width: inputWidth }}
                            aria-label={t.missingWord(i + 1)}
                            autoComplete="off"
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            readOnly={!!checked}
                            value={values[q._key] || ""}
                            onChange={(e) => setValues((v) => ({ ...v, [q._key]: e.target.value }))}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !checked) check();
                            }}
                        />
                    );
                    return (
                        <li key={q._key}>
                            {questions.length > 1 && (
                                <span className="fl-n" aria-hidden="true">
                                    {i + 1}
                                </span>
                            )}
                            <p className="fl-blank-line" lang="fr">
                                {elided ? (
                                    <>
                                        {nb(before.slice(0, elided.index))}
                                        <span className="fl-glue">
                                            {elided[0]}
                                            {input}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        {nb(before)}
                                        {input}
                                    </>
                                )}
                                {nb(after || "")}
                            </p>
                            {result && result.status !== "empty" && (
                                <Feedback kind={result.status}>
                                    <b>
                                        {nb(
                                            result.status === "ok"
                                                ? t.fillOk("")
                                                : result.status === "warn"
                                                  ? t.fillWarn("", result.answer)
                                                  : t.fillKo("", (q.answers ?? [""])[0], (q.answers ?? []).slice(1)),
                                        )}
                                    </b>{" "}
                                    {nb(pick(q, "explanation", lang))}
                                </Feedback>
                            )}
                        </li>
                    );
                })}
            </ol>
            {!checked && (
                <div className="fl-actions">
                    <button type="button" className="fl-btn" onClick={check}>
                        {t.check}
                    </button>
                </div>
            )}
            {missing && !checked && <Feedback kind="warn">{t.fillEmpty}</Feedback>}
        </>
    );
}

/* ---------- 3. Remettre dans l'ordre ---------- */

export function ExOrder({ ex, lang, onDone }: ExerciseBodyProps<FideExOrder>) {
    const t = UI[lang];
    const items = useMemo(() => ex.items ?? [], [ex.items]);
    const poolOrder = useMemo(
        () =>
            seededShuffle(
                items.map((_, i) => i),
                ex._key,
            ),
        [items, ex._key],
    );
    const [placed, setPlaced] = useState<number[]>([]);
    const [checked, setChecked] = useState(false);
    const done = useDoneOnce(onDone);
    const good = placed.filter((itemIndex, slot) => itemIndex === slot).length;

    const label = (i: number) => (
        <span>
            {items[i].speaker && <span className="fl-who-tag">{nb(`${items[i].speaker} :`)}</span>}
            {nb(items[i].text)}
        </span>
    );

    const check = () => {
        setChecked(true);
        done(items.length ? good / items.length : 0);
    };

    return (
        <>
            <ol className="fl-slots" lang="fr">
                {items.map((_, slot) => {
                    const i = placed[slot];
                    if (i === undefined) return <li key={slot} />;
                    const cls = checked ? (i === slot ? "fl-ok" : "fl-ko") : "fl-filled";
                    return (
                        <li
                            key={slot}
                            className={cls}
                            role={checked ? undefined : "button"}
                            tabIndex={checked ? undefined : 0}
                            onClick={() => !checked && setPlaced((p) => p.filter((_, k) => k !== slot))}
                            onKeyDown={(e) => {
                                if (!checked && (e.key === "Enter" || e.key === " ")) {
                                    e.preventDefault();
                                    setPlaced((p) => p.filter((_, k) => k !== slot));
                                }
                            }}
                        >
                            {label(i)}
                            {checked && (i === slot ? <IconOk /> : <IconKo />)}
                        </li>
                    );
                })}
            </ol>
            {!checked && (
                <div className="fl-pool" lang="fr">
                    {poolOrder
                        .filter((i) => !placed.includes(i))
                        .map((i) => (
                            <button type="button" className="fl-choice" key={i} onClick={() => setPlaced((p) => [...p, i])}>
                                {label(i)}
                            </button>
                        ))}
                </div>
            )}
            {!checked && (
                <div className="fl-actions">
                    <button type="button" className="fl-btn" disabled={placed.length < items.length} onClick={check}>
                        {t.check}
                    </button>
                    <span className="fl-hint">{t.orderHint}</span>
                </div>
            )}
            {checked && (
                <Feedback kind={good === items.length ? "ok" : "ko"}>
                    <div>
                        <b>{t.orderResult(good, items.length)}</b> {nb(pick(ex, "explanation", lang))}
                    </div>
                </Feedback>
            )}
        </>
    );
}

/* ---------- 4. Associer ---------- */

export function ExMatch({ ex, lang, onDone }: ExerciseBodyProps<FideExMatch>) {
    const t = UI[lang];
    const pairs = useMemo(() => ex.pairs ?? [], [ex.pairs]);
    const rightOrder = useMemo(
        () =>
            seededShuffle(
                pairs.map((_, i) => i),
                ex._key,
            ),
        [pairs, ex._key],
    );
    const [sel, setSel] = useState<{ side: "L" | "R"; i: number } | null>(null);
    const [links, setLinks] = useState<Record<number, { r: number; c: number }>>({});
    const done = useDoneOnce(onDone);
    const finished = pairs.length > 0 && Object.keys(links).length === pairs.length;
    const good = Object.entries(links).filter(([l, v]) => Number(l) === v.r).length;

    const leftOfRight = (r: number) => {
        const found = Object.entries(links).find(([, v]) => v.r === r);
        return found ? Number(found[0]) : undefined;
    };

    const unlink = (l: number) =>
        setLinks((prev) => {
            const next = { ...prev };
            delete next[l];
            return next;
        });

    const click = (side: "L" | "R", i: number) => {
        if (finished) return;
        if (side === "L" && links[i] !== undefined) return unlink(i);
        if (side === "R") {
            const l = leftOfRight(i);
            if (l !== undefined) return unlink(l);
        }
        if (!sel || sel.side === side) return setSel({ side, i });
        const L = side === "L" ? i : sel.i;
        const R = side === "R" ? i : sel.i;
        const used = new Set(Object.values(links).map((v) => v.c));
        const c = pairs.findIndex((_, n) => !used.has(n));
        const next = { ...links, [L]: { r: R, c } };
        setLinks(next);
        setSel(null);
        if (Object.keys(next).length === pairs.length) {
            const g = Object.entries(next).filter(([l, v]) => Number(l) === v.r).length;
            done(g / pairs.length);
        }
    };

    const itemClass = (side: "L" | "R", i: number) => {
        const l = side === "L" ? i : leftOfRight(i);
        const link = l !== undefined ? links[l] : undefined;
        if (finished && link) return `fl-choice ${Number(l) === link.r ? "fl-ok" : "fl-ko"}`;
        if (link) return "fl-choice fl-linked";
        if (sel && sel.side === side && sel.i === i) return "fl-choice fl-sel";
        return "fl-choice";
    };

    // Le même numéro des deux côtés montre la paire ; une fois fini, l'icône donne le résultat.
    const pairMark = (side: "L" | "R", i: number) => {
        const l = side === "L" ? i : leftOfRight(i);
        const link = l !== undefined ? links[l] : undefined;
        if (!link) return null;
        if (finished) return side === "R" ? Number(l) === link.r ? <IconOk /> : <IconKo /> : null;
        return <span className="fl-pair">{link.c + 1}</span>;
    };

    // Une fois fini, la colonne de droite s'aligne sur les réponses de l'élève
    const rightColumn = finished ? pairs.map((_, l) => links[l].r) : rightOrder;

    return (
        <>
            <div className="fl-match" lang="fr" style={{ gridTemplateRows: `repeat(${pairs.length}, auto)` }}>
                {pairs.map((p, i) => (
                    <button type="button" key={p._key} className={itemClass("L", i)} disabled={finished} onClick={() => click("L", i)} aria-pressed={sel?.side === "L" && sel.i === i}>
                        <span>{nb(p.left)}</span>
                        {pairMark("L", i)}
                    </button>
                ))}
                {rightColumn.map((r) => (
                    <button type="button" key={pairs[r]._key} className={itemClass("R", r)} disabled={finished} onClick={() => click("R", r)} aria-pressed={sel?.side === "R" && sel.i === r}>
                        <span>{nb(pairs[r].right)}</span>
                        {pairMark("R", r)}
                    </button>
                ))}
            </div>
            {finished && (
                <Feedback kind={good === pairs.length ? "ok" : "ko"}>
                    <div>
                        <b>{t.matchResult(good, pairs.length)}</b>{" "}
                        {good < pairs.length && (
                            <>
                                {t.matchPairs}
                                <ul className="fl-pairs" lang="fr">
                                    {pairs.map((p) => (
                                        <li key={p._key}>
                                            <span>{nb(p.left)}</span> = {nb(p.right)}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                        {nb(pick(ex, "explanation", lang))}
                    </div>
                </Feedback>
            )}
        </>
    );
}

/* ---------- 5. Vrai ou faux sur la vidéo ---------- */

export function ExTrueFalse({ ex, lang, onDone, seek }: ExerciseBodyProps<FideExTrueFalse>) {
    const t = UI[lang];
    const questions = ex.questions ?? [];
    const [answers, setAnswers] = useState<Record<string, boolean>>({});
    const done = useDoneOnce(onDone);

    const answer = (key: string, value: boolean) => {
        if (key in answers) return;
        const next = { ...answers, [key]: value };
        setAnswers(next);
        if (questions.every((q) => q._key in next)) {
            const good = questions.filter((q) => next[q._key] === !!q.isTrue).length;
            done(questions.length ? good / questions.length : 0);
        }
    };

    return (
        <ul className="fl-tf">
            {questions.map((q) => {
                const has = q._key in answers;
                const ok = has && answers[q._key] === !!q.isTrue;
                const btn = (value: boolean) => (
                    <button
                        type="button"
                        disabled={has}
                        aria-pressed={has && answers[q._key] === value}
                        className={`fl-choice${has && value === !!q.isTrue ? " fl-ok" : has && answers[q._key] === value ? " fl-ko" : ""}`}
                        onClick={() => answer(q._key, value)}
                    >
                        {value ? t.trueLabel : t.falseLabel}
                        {has && value === !!q.isTrue && <IconOk />}
                        {has && value !== !!q.isTrue && answers[q._key] === value && <IconKo />}
                    </button>
                );
                return (
                    <li key={q._key}>
                        <div className="fl-tfq">
                            <span lang="fr">{nb(q.statement)}</span>
                            <div className="fl-vf">
                                {btn(true)}
                                {btn(false)}
                            </div>
                        </div>
                        {has && (
                            <Feedback kind={ok ? "ok" : "ko"}>
                                <div>
                                    {nb(pick(q, "explanation", lang))}{" "}
                                    {q.time && (
                                        <button type="button" className="fl-link" onClick={() => seek(toSeconds(q.time))}>
                                            {t.seeAt(q.time)}
                                        </button>
                                    )}
                                </div>
                            </Feedback>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

"use client";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUp, Check, X, Play, Phone, ListOrdered, MessagesSquare, Undo2 } from "lucide-react";
import type { FideExFill, FideExOrder, FideExListen, FideExMatch, FideExTrueFalse, LessonLang } from "@/app/types/fide/lesson";
import { AnswerChoices, PairBoard, type PairSelection } from "@/app/[locale]/(sfn)/fide/components/practice/Practice";
import { ListeningPlayer } from "@/app/[locale]/(sfn)/fide/components/practice/ListeningPlayer";
import { audioUrl, checkBlank, nb, pick, seededShuffle, toSeconds, UI } from "./lessonUtils";
import { useLessonAudio } from "./LessonAudio";

type Body<T> = { ex: T; lang: LessonLang; finish: (score: number) => void; jump: () => void };
function text(lang: LessonLang) {
    return { t: UI[lang], tr: (fr: string, en: string) => (lang === "fr" ? fr : en), field: (obj: unknown, name: string) => nb(pick(obj, name, lang)) };
}

export function OneByOne({
    ex,
    lang,
    finish,
    jump,
    seek,
    active,
}: Body<FideExListen | FideExTrueFalse> & { seek: (seconds: number) => void; active: boolean }) {
    const { tr, t, field } = text(lang);
    const { stop, videoRef } = useLessonAudio();
    const [rate, setRate] = useState(1);
    const [index, show] = useState(0);
    const [answers, save] = useState<number[]>([]);
    const listen = ex._type === "fideExListen";
    const list = ex.questions ?? [];
    const audio = listen ? ex.questions?.[index] : undefined;
    const fact = !listen ? ex.questions?.[index] : undefined;
    const choices = listen ? (audio?.choices ?? []).map((c) => nb(c.text)) : [t.trueLabel, t.falseLabel];
    const right = (i: number) => (listen ? (ex.questions?.[i].choices?.findIndex((c) => c.correct) ?? -1) : ex.questions?.[i].isTrue ? 0 : 1);
    const choice = answers[index],
        checked = choice != null,
        good = choice === right(index);
    const answer = (i: number) => {
        if (checked) return;
        const next = [...answers, i];
        save(next);
        if (next.length === list.length) finish(next.filter((v, j) => v === right(j)).length / list.length);
    };
    const move = (i: number) => {
        show(i);
        jump();
    };
    const instruction = field(ex, "instruction");
    const title = listen ? tr("Écouter et choisir", "Listen and choose") : tr("Vrai ou faux ?", "True or false?");
    return (
        <>
            <div className="fp-between">
                <h3>{title}</h3>
                <span className="fp-index">
                    {index + 1} / {list.length}
                </span>
            </div>
            <p className="fp-instruction">{listen ? instruction : instruction.replace(/^((vrai ou faux)|(true or false))\s*\?\s*/i, "")}</p>
            {active && audio?.audio && (
                <ListeningPlayer
                    key={audio._key}
                    lang={lang}
                    src={audioUrl(audio.audio)}
                    rate={rate}
                    setRate={setRate}
                    answered={checked}
                    videoRef={videoRef}
                    onStart={stop}
                />
            )}
            {fact && (
                <div className="fp-statement">
                    <span aria-hidden>«</span>
                    <p lang="fr">{nb(fact.statement)}</p>
                </div>
            )}
            <AnswerChoices
                key={index}
                options={choices}
                selected={choice}
                correct={right(index)}
                onChoose={answer}
                lang={listen ? "fr" : lang}
                binary={!listen}
            />
            {checked && (
                <div className={"fp-explain " + (good ? "fp-correct" : "fp-wrong")} role="status">
                    <div className="fp-row">
                        {good ? <Check size={19} /> : <X size={19} />}
                        <b>{good ? t.bravo : t.notQuite}</b>
                    </div>
                    <p>{field(list[index], "explanation")}</p>
                    {fact?.time && (
                        <button type="button" className="fp-row fp-replay" onClick={() => seek(toSeconds(fact.time))}>
                            <Play size={15} />
                            {t.seeAt(fact.time)}
                        </button>
                    )}
                </div>
            )}
            <div className="fp-footbar fp-between">
                <div className="fp-dots">
                    {list.map((line, i) => (
                        <button
                            type="button"
                            key={line._key}
                            aria-label={"Question " + (i + 1) + (answers[i] == null ? "" : answers[i] === right(i) ? " · " + t.bravo : " · " + t.notQuite)}
                            disabled={i > answers.length}
                            aria-current={i === index ? "step" : undefined}
                            onClick={() => move(i)}
                        >
                            <i className={answers[i] == null ? "" : answers[i] === right(i) ? "fp-correct" : "fp-wrong"} />
                        </button>
                    ))}
                </div>
                {index < list.length - 1 && (
                    <button type="button" className="fp-action fp-row" disabled={!checked} onClick={() => move(index + 1)}>
                        {tr("Suivante", "Next")}
                        <ArrowRight size={18} />
                    </button>
                )}
            </div>
        </>
    );
}
export function Fill({ ex, finish, lang, jump }: Body<FideExFill>) {
    const questions = ex.questions ?? [];
    const { tr, t, field } = text(lang);
    const [values, set] = useState<Record<number, string>>({}),
        [results, check] = useState<ReturnType<typeof checkBlank>[]>();
    const missing = questions.findIndex((q, i) => checkBlank(values[i] || "", q.answers ?? []).status === "empty");
    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (results) return;
        if (missing >= 0) {
            e.currentTarget.querySelectorAll("input")[missing].focus();
            return;
        }
        const r = questions.map((q, i) => checkBlank(values[i], q.answers ?? []));
        check(r);
        finish(r.filter((v) => v.status !== "ko").length / r.length);
        jump();
    }
    return (
        <form onSubmit={submit}>
            <h3>{tr("Le mot manquant", "The missing word")}</h3>
            <p className="fp-instruction">{field(ex, "instruction")}</p>
            <ol className="fp-lines">
                {questions.map((q, i) => {
                    const [a, b] = nb(q.sentence || "___").split("___"),
                        r = results?.[i],
                        ok = r && r.status !== "ko";
                    return (
                        <li key={q._key} className={r ? (ok ? "fp-correct" : "fp-wrong") : ""}>
                            <span className="fp-line-no">{r ? ok ? <Check size={18} /> : <X size={18} /> : i + 1}</span>
                            <div>
                                <p lang="fr">
                                    {a}
                                    <input
                                        required
                                        lang="fr"
                                        aria-label={t.missingWord(i + 1)}
                                        autoComplete="off"
                                        spellCheck="false"
                                        readOnly={!!r}
                                        autoCorrect="off"
                                        autoCapitalize="off"
                                        style={{ width: Math.min(16, Math.max(7.5, ...(q.answers ?? []).map((a) => a.length * 0.66 + 1.6))) + "em" }}
                                        value={values[i] || ""}
                                        onChange={(e) => set({ ...values, [i]: e.target.value })}
                                    />
                                    {b}
                                </p>
                                {r && (
                                    <details open={r.status !== "ok"}>
                                        <summary>
                                            {r.status === "ok"
                                                ? tr("Voir l’explication", "See why")
                                                : r.status === "warn"
                                                  ? t.fillWarn("", r.answer)
                                                  : t.fillKo("", r.answer, q.answers?.slice(1) ?? [])}
                                        </summary>
                                        <p>{field(q, "explanation")}</p>
                                    </details>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
            {!results && (
                <div className="fp-footbar fp-between">
                    <span>
                        {Object.values(values).filter((v) => v.trim()).length} / {questions.length}
                    </span>
                    <button className="fp-action fp-row" disabled={missing >= 0}>
                        {t.check}
                        <Check size={18} />
                    </button>
                </div>
            )}
        </form>
    );
}
export function Arrange({ ex, finish, lang, jump }: Body<FideExOrder>) {
    const items = ex.items ?? [];
    const dialogue = items.some((item) => item.speaker);
    const call = /appel|téléphon/.test(ex.instruction_fr ?? "");
    const box = useRef<HTMLDivElement>(null);
    const { tr, t, field } = text(lang),
        [picked, set] = useState<number[]>([]),
        [done, check] = useState(false);
    const [full, expand] = useState(false);
    const [pool] = useState(() =>
        seededShuffle(
            items.map((_, i) => i),
            ex._key,
        ),
    );
    const line = (i: number) => (
        <span lang="fr">
            {items[i].speaker && <b>{items[i].speaker}</b>}
            {nb(items[i].text)}
        </span>
    );
    const n = items.length,
        correct = picked.filter((v, i) => v === i).length;
    return (
        <>
            <h3>{tr("Remettre en ordre", "Put in order")}</h3>
            <p className="fp-instruction">{field(ex, "instruction")}</p>
            <div className="fp-call" ref={box}>
                <div className="fp-row">
                    {call ? <Phone size={18} /> : dialogue ? <MessagesSquare size={18} /> : <ListOrdered size={18} />}
                    <b>{call ? tr("Au téléphone", "On the phone") : dialogue ? tr("Dialogue", "Conversation") : tr("Votre réponse", "Your answer")}</b>
                    <span>
                        {picked.length} / {n}
                    </span>
                </div>
                {!picked.length && <p>{dialogue ? tr("Qui parle en premier ?", "Who speaks first?") : tr("Par quoi commence-t-on ?", "What comes first?")}</p>}
                {picked.length > 1 && !done && (
                    <button type="button" className="fp-full" aria-expanded={full} onClick={() => expand(!full)}>
                        {full ? tr("Réduire", "Collapse") : tr("Voir le début", "Show previous lines")}
                    </button>
                )}
                {picked.map((i, k) =>
                    !full && !done && k < picked.length - 1 ? null : (
                        <button
                            type="button"
                            key={i}
                            className={"fp-turn " + (done ? (i === k ? "fp-correct" : "fp-wrong") : "")}
                            disabled={done}
                            onClick={() => set(picked.filter((v) => v !== i))}
                        >
                            <i>{k + 1}</i>
                            {line(i)}
                            {done ? i === k ? <Check size={18} /> : <X size={18} /> : <Undo2 size={16} />}
                        </button>
                    ),
                )}
            </div>
            {!done && (
                <div className="fp-replies">
                    {pool
                        .filter((i) => !picked.includes(i))
                        .map((i) => (
                            <button
                                type="button"
                                key={i}
                                className="fp-turn"
                                onClick={() => {
                                    expand(false);
                                    set([...picked, i]);
                                    requestAnimationFrame(() => {
                                        if (box.current && box.current.getBoundingClientRect().top < 68) box.current.scrollIntoView();
                                    });
                                }}
                            >
                                {line(i)}
                                <ArrowUp size={18} />
                            </button>
                        ))}
                </div>
            )}
            {!done && (
                <div className="fp-footbar fp-between">
                    <span>{tr("Touchez un élément pour le retirer.", "Tap an item to remove it.")}</span>
                    <button
                        type="button"
                        className="fp-action"
                        disabled={picked.length < n}
                        onClick={() => {
                            check(true);
                            finish(correct / n);
                            jump();
                        }}
                    >
                        {t.check}
                    </button>
                </div>
            )}
            {done && (
                <div className="fp-explain">
                    <b>{t.orderResult(correct, n)}</b>
                    <p>{field(ex, "explanation")}</p>
                    {correct < n && (
                        <details open>
                            <summary>{tr("Le bon ordre", "Correct order")}</summary>
                            {items.map((item, i) => (
                                <p key={i}>
                                    {i + 1}. {item.text}
                                </p>
                            ))}
                        </details>
                    )}
                </div>
            )}
        </>
    );
}

export function Connect({ ex, finish, lang, jump }: Body<FideExMatch>) {
    const { tr, t, field } = text(lang);
    const pairs = ex.pairs ?? [];
    const [selected, select] = useState<PairSelection>();
    const [links, set] = useState<Record<number, number>>({});
    const [done, check] = useState(false);
    const [right] = useState(() =>
        seededShuffle(
            pairs.map((_, i) => i),
            ex._key,
        ),
    );
    const count = Object.keys(links).length,
        n = pairs.length;
    const good = pairs.filter((_, i) => right[links[i]] === i).length;
    const hit = ({ side, index }: PairSelection) => {
        const left = side === "left" ? index : Number(Object.keys(links).find((k) => links[+k] === index));
        if (links[left] != null) {
            const next = { ...links };
            delete next[left];
            set(next);
            select(undefined);
            return;
        }
        if (selected && selected.side !== side) {
            set({ ...links, [side === "left" ? index : selected.index]: side === "right" ? index : selected.index });
            select(undefined);
        } else select(selected?.index === index ? undefined : { side, index });
    };
    return (
        <>
            <h3>{tr("Associer les paires", "Match the pairs")}</h3>
            <p className="fp-instruction">{done ? t.matchResult(good, n) : field(ex, "instruction")}</p>
            {done ? (
                <>
                    <ul className="fp-pair-key">
                        {pairs.map((pair, i) => {
                            const chosen = right[links[i]],
                                ok = i === chosen;
                            return (
                                <li key={pair._key} lang="fr" className={ok ? "fp-correct" : "fp-wrong"}>
                                    <span>{nb(pair.left)}</span>
                                    {ok ? <Check size={18} /> : <X size={18} />}
                                    <span>
                                        {!ok && <del>{nb(pairs[chosen].right)}</del>}
                                        <strong>{nb(pair.right)}</strong>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="fp-explain">{field(ex, "explanation")}</div>
                </>
            ) : (
                <>
                    <PairBoard
                        left={pairs.map((p) => nb(p.left))}
                        right={right.map((i) => nb(pairs[i].right))}
                        leftLang="fr"
                        links={links}
                        selected={selected}
                        onSelect={hit}
                    />
                    <div className="fp-footbar fp-between">
                        <span role="status">
                            {selected ? tr("Choisissez l’autre élément.", "Choose the other item.") : count + " / " + n + tr(" paires", " pairs")}
                        </span>
                        <button
                            type="button"
                            className="fp-action"
                            disabled={count < n}
                            onClick={() => {
                                check(true);
                                finish(good / n);
                                jump();
                            }}
                        >
                            {t.check}
                        </button>
                    </div>
                </>
            )}
        </>
    );
}

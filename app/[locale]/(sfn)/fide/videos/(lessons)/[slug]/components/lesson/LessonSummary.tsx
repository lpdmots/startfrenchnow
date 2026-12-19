"use client";

import "./lessonReference.css";
import Image from "next/image";
import {
    ArrowRight,
    BookOpen,
    Eye,
    EyeOff,
    CalendarX,
    CalendarCheck,
    CalendarClock,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsDownUp,
    ChevronsUpDown,
    Clock3,
    Headphones,
    Languages,
    Phone,
    Square,
    Star,
    Volume2,
} from "lucide-react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
    FideDiagramDialogue,
    FideDiagramSteps,
    FideDiagramTable,
    FideDiagramTimeline,
    FideRichText,
    FideSummaryBlock,
    FideSummaryCallout,
    FideWordGroup,
    LessonLang,
} from "@/app/types/fide/lesson";
import { useLessonAudio } from "./LessonAudio";
import { ICONS } from "./LessonPart";
import { nb, pick, pickArray, UI } from "./lessonUtils";

/* ---------- Texte riche : points, « phrases en français », mots traduits ---------- */

// Espaces insécables dans le texte des blocs (le texte vient du Studio).
function withNbsp(blocks?: FideRichText): FideRichText {
    return (blocks ?? []).map((block: any) =>
        block?._type === "block" && Array.isArray(block.children)
            ? {
                  ...block,
                  children: block.children.map((child: any) => (typeof child?.text === "string" ? { ...child, text: nb(child.text) } : child)),
              }
            : block,
    );
}

const richComponents: PortableTextComponents = {
    marks: {
        fr: ({ children }) => <q lang="fr">{children}</q>,
        gloss: ({ children, value }) => (
            <span className="fl-g" tabIndex={0} data-en={value?.en || ""}>
                {children}
            </span>
        ),
    },
    list: {
        bullet: ({ children }) => <ul>{children}</ul>,
        number: ({ children }) => <ol>{children}</ol>,
    },
    block: {
        normal: ({ children }) => <p>{children}</p>,
    },
};

/** Texte simple des titres de schéma et des cases : « [mot|english] » devient un mot traduit au toucher, « **mot** » est mis en gras. */
function Inline({ text }: { text: string }) {
    const parts = nb(text).split(/(\[[^\[\]|]+\|[^\[\]]+\]|\*\*[^*]+\*\*)/g);
    return (
        <>
            {parts.map((part, i) => {
                const gloss = /^\[([^\[\]|]+)\|([^\[\]]+)\]$/.exec(part);
                if (gloss)
                    return (
                        <span key={i} className="fl-g" tabIndex={0} data-en={gloss[2]}>
                            {gloss[1]}
                        </span>
                    );
                const bold = /^\*\*([^*]+)\*\*$/.exec(part);
                return bold ? <b key={i}>{bold[1]}</b> : part;
            })}
        </>
    );
}

function Rich({ value }: { value?: FideRichText }) {
    if (!value?.length) return null;
    return (
        <div className="fl-rich">
            <PortableText value={withNbsp(value)} components={richComponents} />
        </div>
    );
}

/* ---------- Infobulle de traduction (survol à la souris, toucher sur téléphone, clavier) ---------- */

function useGlossTooltip(rootRef: React.RefObject<HTMLElement | null>) {
    const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
    const openRef = useRef<HTMLElement | null>(null);
    const tipRef = useRef<HTMLDivElement | null>(null);
    // Comment et quand l'infobulle ouverte l'a été : un toucher donne d'abord le focus, puis le clic.
    const openedRef = useRef<{ by: "hover" | "focus" | "click"; at: number }>({
        by: "click",
        at: 0,
    });

    const hide = useCallback(() => {
        openRef.current?.classList.remove("fl-open");
        openRef.current?.removeAttribute("aria-describedby");
        openRef.current = null;
        setTip(null);
    }, []);

    const show = useCallback((el: HTMLElement, by: "hover" | "focus" | "click" = "click") => {
        openedRef.current = { by, at: Date.now() };
        if (openRef.current === el) return;
        openRef.current?.classList.remove("fl-open");
        openRef.current?.removeAttribute("aria-describedby");
        openRef.current = el;
        el.classList.add("fl-open");
        el.setAttribute("aria-describedby", "fl-tip");
        const r = el.getBoundingClientRect();
        setTip({ text: el.dataset.en || "", x: r.left + r.width / 2, y: r.top });
    }, []);

    // Placement après rendu (on connaît alors la taille de l'infobulle)
    useEffect(() => {
        const node = tipRef.current;
        const el = openRef.current;
        if (!tip || !node || !el) return;
        const r = el.getBoundingClientRect();
        const tw = node.offsetWidth;
        const th = node.offsetHeight;
        const x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), window.innerWidth - tw - 8);
        let y = r.top - th - 8;
        if (y < 8) y = r.bottom + 8;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
    }, [tip]);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const glossOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest(".fl-g") as HTMLElement | null) : null);
        const over = (e: PointerEvent) => {
            const g = glossOf(e.target);
            if (g && e.pointerType === "mouse") show(g, "hover");
        };
        const out = (e: PointerEvent) => {
            const g = glossOf(e.target);
            if (g && e.pointerType === "mouse") hide();
        };
        const click = (e: MouseEvent) => {
            const g = glossOf(e.target);
            if (g) {
                const { by, at } = openedRef.current;
                // Ouverte à l'instant par le focus du même toucher, ou par le survol : le clic la garde ouverte.
                const justOpened = by === "hover" || (by === "focus" && Date.now() - at < 600);
                if (openRef.current === g && !justOpened) hide();
                else show(g, "click");
            } else if (openRef.current) hide();
        };
        const focusIn = (e: FocusEvent) => {
            const g = glossOf(e.target);
            if (g) show(g, "focus");
        };
        const focusOut = (e: FocusEvent) => {
            if (glossOf(e.target)) hide();
        };
        const onScroll = () => openRef.current && hide();
        const escape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && openRef.current) hide();
        };
        document.addEventListener("keydown", escape);
        root.addEventListener("pointerover", over);
        root.addEventListener("pointerout", out);
        document.addEventListener("click", click);
        root.addEventListener("focusin", focusIn);
        root.addEventListener("focusout", focusOut);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            document.removeEventListener("keydown", escape);
            root.removeEventListener("pointerover", over);
            root.removeEventListener("pointerout", out);
            document.removeEventListener("click", click);
            root.removeEventListener("focusin", focusIn);
            root.removeEventListener("focusout", focusOut);
            window.removeEventListener("scroll", onScroll);
        };
    }, [rootRef, show, hide]);

    return tip ? (
        <div ref={tipRef} className="fl-tip" id="fl-tip" role="tooltip" lang="en" style={{ left: -9999, top: -9999 }}>
            {tip.text}
        </div>
    ) : null;
}

/* ---------- Blocs ---------- */

const CALLOUT_COLORS = { exam: "fl-c-blue", tip: "fl-c-green", warning: "fl-c-coral" } as const;

function Callout({ block, lang, wide }: { block: FideSummaryCallout; lang: LessonLang; wide: boolean }) {
    const kind = block.kind ?? "exam";
    return (
        <div className={`fl-callout ${CALLOUT_COLORS[kind]}${wide ? " fl-wide" : ""}`}>
            <p className="fl-callout-label">
                <span className="fl-badge">{ICONS[kind]}</span>
                {UI[lang].callouts[kind]}
            </p>
            <Rich value={pickArray<FideRichText>(block, "text", lang)} />
        </div>
    );
}

function DiagramHead({
    block,
    lang,
    icon,
}: {
    block: {
        title_fr?: string;
        title_en?: string;
        lead_fr?: string;
        lead_en?: string;
    };
    lang: LessonLang;
    icon?: React.ReactNode;
}) {
    const lead = pick(block, "lead", lang);
    return (
        <>
            <h3>
                {icon && <span className="fl-head-icon">{icon}</span>}
                {nb(pick(block, "title", lang))}
            </h3>
            {lead && (
                <p className="fl-lead">
                    <Inline text={lead} />
                </p>
            )}
        </>
    );
}

function DialogueDiagram({ block, lang }: { block: FideDiagramDialogue; lang: LessonLang }) {
    const t = UI[lang];
    const { play, stop, playingId } = useLessonAudio();
    const playlist = (block.playlist ?? []).filter((line) => line.audio);
    const playing = playlist.find((line) => playingId === `dialogue-${block._key}-${line._key}`);
    const next = (index: number) => {
        const line = playlist[index];
        if (line) play(line.audio, `dialogue-${block._key}-${line._key}`, { onEnded: () => next(index + 1) });
    };
    const steps = block.steps ?? [];
    // Certaines salutations n'ont pas d'étape associée. La première réplique annotée
    // indique lequel des deux interlocuteurs commence le dialogue.
    const anchor = playlist.findIndex((line) => line.highlight?.length);
    const firstLeft = anchor >= 0 && (steps[playlist[anchor].highlight![0] - 1]?.side === "left") === (anchor % 2 === 0);
    const transcript = playlist.length > 0 && playlist.every((line) => line.text);
    const lead = pick(block, "lead", lang);
    let n = 0;
    return (
        <div className="fl-diagram fp-script">
            <h3>{nb(pick(block, "title", lang))}</h3>
            {playlist.length > 0 && (
                <div className="fp-script-body">
                    <div className="fp-transport fp-row">
                        <button type="button" className="fp-action" onClick={() => (playing ? stop() : next(0))} aria-pressed={!!playing}>
                            {playing ? <Square size={17} /> : <Headphones size={19} />}
                            {playing ? t.stop : t.listenCall}
                        </button>
                        <span>
                            {playlist.length} {lang === "fr" ? "répliques" : "lines"}
                        </span>
                    </div>
                    {transcript &&
                        playlist.map((line, i) => {
                            const left = (i % 2 === 0) === firstLeft;
                            const current = line === playing;
                            return (
                                <button
                                    type="button"
                                    className="fp-utterance"
                                    key={line._key}
                                    aria-pressed={current}
                                    onClick={() => (current ? stop() : play(line.audio, "dialogue-" + block._key + "-" + line._key))}
                                >
                                    <span className={"fp-speaker" + (left ? " fp-client" : "")}>{pick(block, left ? "leftLabel" : "rightLabel", lang)}</span>
                                    <span lang="fr">{nb(line.text || "")}</span>
                                    <span className="fp-sound-dot">{current ? <Square size={16} /> : <Volume2 size={17} />}</span>
                                </button>
                            );
                        })}
                </div>
            )}
            {steps.length > 0 && (
                <details className="fp-steps" open={!transcript}>
                    <summary>
                        {lang === "fr" ? "Les étapes du dialogue" : "Dialogue steps"}
                        <ChevronDown size={20} />
                    </summary>
                    {lead && (
                        <p className="fl-lead">
                            <Inline text={lead} />
                        </p>
                    )}
                    <div className="fl-diagram-body fl-lanes" aria-hidden="true">
                        <span>
                            {ICONS.person}
                            {pick(block, "leftLabel", lang)}
                        </span>
                        <span>
                            {pick(block, "rightLabel", lang)}
                            {ICONS.other}
                        </span>
                    </div>
                    <div className="fl-talk">
                        {(block.steps ?? []).map((step, i) => {
                            const num = step.numbered !== false && step.side !== "right" ? ++n : null;
                            return (
                                <div
                                    key={step._key}
                                    className={`fl-line${step.side === "right" ? " fl-right" : ""}${playing?.highlight?.includes(i + 1) ? " fl-playing" : ""}`}
                                >
                                    {num !== null && <span className="fl-num">{num}</span>}
                                    <div className="fl-what">{nb(pick(step, "label", lang))}</div>
                                    <q lang="fr">{nb(step.text || "")}</q>
                                </div>
                            );
                        })}
                    </div>
                </details>
            )}
        </div>
    );
}

function StepsDiagram({ block, lang }: { block: FideDiagramSteps; lang: LessonLang }) {
    return (
        <div className="fl-diagram fl-panel">
            <DiagramHead block={block} lang={lang} />
            <ol className="fl-steps fl-diagram-body">
                {(block.items ?? []).map((item, i) => (
                    <li key={item._key}>
                        <span className="fl-num" aria-hidden="true">
                            {i + 1}
                        </span>
                        <span className="fl-step-title">{nb(pick(item, "title", lang))}</span>
                        {item.example && <q lang="fr">{nb(item.example)}</q>}
                    </li>
                ))}
            </ol>
        </div>
    );
}

function TimelineDiagram({ block, lang }: { block: FideDiagramTimeline; lang: LessonLang }) {
    return (
        <div className="fl-diagram fl-panel">
            <DiagramHead block={block} lang={lang} />
            <ol className="fl-timeline fl-diagram-body">
                {(block.events ?? []).map((event) => (
                    <li key={event._key} className={event.isNow ? "fl-now" : undefined}>
                        <span className="fl-when" lang="fr">
                            {nb(event.when || "")}
                        </span>
                        {pick(event, "label", lang) && <span className="fl-label">{nb(pick(event, "label", lang))}</span>}
                        {event.example && <q lang="fr">{nb(event.example)}</q>}
                    </li>
                ))}
            </ol>
        </div>
    );
}

function TableDiagram({ lang, tables }: { lang: LessonLang; tables: FideDiagramTable[] }) {
    const [active, setActive] = useState(0);
    const block = tables[active];
    const section = useRef<HTMLElement>(null);
    const [quiz, setQuiz] = useState(false);
    const [shown, reveal] = useState<Set<string>>(() => new Set());
    const fr = lang === "fr";
    const columns = pickArray<string[]>(block, "columns", lang) ?? [];
    const rows = block.rows ?? [];
    const count = Math.max(columns.length, ...rows.map((row) => row.cells?.length ?? 0));
    const comparison = block.columns_fr?.slice(1).join("") === "+−=";
    const participles = rows.some((row) => row.cells?.[1]?.includes(" → "));
    const situations = block.columns_fr?.[0] === "Ce qui se passe";
    const style = comparison ? "fp-comparison" : participles ? "fp-participles" : situations ? "fp-situations" : count > 2 ? "fp-columns" : "";
    const title = nb(pick(block, "title", lang));
    const lead = pick(block, "lead", lang);
    const navTitle = fr ? "Tableaux de la leçon" : "Lesson tables";

    const previousTop = useRef<number | null>(null);
    useLayoutEffect(() => {
        const top = previousTop.current;
        previousTop.current = null;
        if (top === null || !section.current) return;
        const delta = section.current.getBoundingClientRect().top - top;
        if (delta) window.scrollBy({ top: delta, behavior: "instant" });
    }, [active]);
    function choose(index: number) {
        if (index === active) return;
        // Réserver seulement la place nécessaire pour éviter que la fin de page
        // ne remonte sous le pointeur en passant à un tableau plus court.
        const el = section.current;
        previousTop.current = el?.getBoundingClientRect().top ?? null;
        if (el) {
            const below = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
            el.style.minHeight = Math.max(0, el.offsetHeight - below) + "px";
        }
        setActive(index);
        setQuiz(false);
        reveal(new Set());
    }
    function cell(row: NonNullable<FideDiagramTable["rows"]>[number], j: number, raw: string) {
        const translated = !fr && row.cells_en?.[j]?.trim();
        const value = translated || raw;
        const key = row._key + ":" + (participles ? 1 : j);
        const test = quiz && j > 0 && (comparison || participles || j === count - 1);
        const hidden = test && !shown.has(key);
        const blank = (
            <span className="fp-blank">
                <Eye size={16} />
            </span>
        );
        let content: React.ReactNode = <Inline text={value} />;
        // Garder les infinitifs et le contexte visibles lorsque l'élève cherche la forme conjuguée.
        if (participles && j === 1 && value.includes(" → ")) {
            content = (
                <span className="fp-conjugations">
                    {value
                        .replace(/^-er : /, "")
                        .split(", ")
                        .map((pair, i) => {
                            const [verb, form] = pair.split(" → ");
                            return (
                                <span key={i}>
                                    {verb}
                                    {form && (
                                        <>
                                            <ArrowRight size={14} />
                                            {hidden ? blank : <b>{form}</b>}
                                        </>
                                    )}
                                </span>
                            );
                        })}
                </span>
            );
        } else if (situations && j === 0) {
            const Icon = /autre date/.test(raw) ? CalendarClock : /viens pas/.test(raw) ? CalendarX : Clock3;
            content = (
                <span className="fp-row fp-event">
                    <span>
                        <Icon size={21} />
                    </span>
                    {content}
                </span>
            );
        } else if (j > 0) {
            const targets = participles
                ? (row.cells?.[1] ?? "")
                      .split(", ")
                      .map((p) => p.split(" → ")[1])
                      .filter(Boolean)
                : comparison
                  ? ["plus de", "moins de", "autant de", "plus", "moins", "aussi", "autant"]
                  : situations
                    ? ["reporter", "annuler", "en retard"]
                    : block.columns_fr?.[j] === "En Suisse"
                      ? ["bancomat", "IBAN", "compte privé", "extrait de compte", "bloquer", "natel", "ORP", "CFF", "avis de réception"]
                      : columns[j] === "Exemple" || block.columns_fr?.[j] === "Exemple"
                        ? (row.cells?.[0] ?? "").split(", ")
                        : [];
            const match = targets.find((word) => word && value.includes(word) && !/[\[*]/.test(value));
            if (hidden && (!match || (!comparison && !participles)))
                content = (
                    <>
                        <Eye size={17} />
                        {fr ? "Voir la réponse" : "Show answer"}
                    </>
                );
            else if (match) {
                const start = value.indexOf(match);
                content = (
                    <>
                        {nb(value.slice(0, start))}
                        {hidden ? blank : <mark>{match}</mark>}
                        {nb(value.slice(start + match.length))}
                    </>
                );
            }
            if (situations && !hidden) content = <span className="fp-said">{content}</span>;
        }
        const language = translated ? "en" : "fr";
        if (j === 0)
            return (
                <th key={j} scope="row" lang={language}>
                    {content}
                </th>
            );
        return (
            <td key={j} data-name={columns[j]}>
                <div lang={language}>
                    {test ? (
                        <button
                            type="button"
                            className="fp-reveal"
                            aria-expanded={!hidden}
                            aria-label={hidden ? (fr ? "Afficher" : "Reveal") + " · " + row.cells?.[0] + " · " + (columns[j] || j) : undefined}
                            onClick={() => {
                                const next = new Set(shown);
                                if (hidden) next.add(key);
                                else next.delete(key);
                                reveal(next);
                            }}
                        >
                            {content}
                        </button>
                    ) : (
                        content
                    )}
                </div>
            </td>
        );
    }
    return (
        <section ref={section} className={"fl-diagram fp-reference " + style}>
            {tables.length > 1 && (
                <nav className="fp-table-nav" aria-label={navTitle}>
                    <div className="fp-row">
                        <BookOpen size={19} />
                        {navTitle}
                    </div>
                    <div className="fp-table-links" style={{ "--tables": tables.length } as React.CSSProperties}>
                        {tables.map((t, i) => (
                            <button type="button" onClick={() => choose(i)} key={t._key} aria-pressed={i === active}>
                                {nb(pick(t, "title", lang))}
                            </button>
                        ))}
                    </div>
                </nav>
            )}
            <div className="fp-between fp-table-top">
                <h3 aria-live="polite">{title}</h3>
                {count > 1 && (
                    <button
                        type="button"
                        className="fp-row fp-test"
                        aria-pressed={quiz}
                        onClick={() => {
                            setQuiz(!quiz);
                            reveal(new Set());
                        }}
                    >
                        {quiz ? <Eye size={18} /> : <EyeOff size={18} />}
                        {quiz ? (fr ? "Tout afficher" : "Show all") : fr ? "Me tester" : "Test myself"}
                    </button>
                )}
            </div>
            {(quiz || lead) && (
                <p className="fp-guide">
                    {quiz ? fr ? "Dites la réponse à voix haute, puis vérifiez-la." : "Say the answer aloud, then check it." : <Inline text={lead} />}
                </p>
            )}
            <table aria-label={title} role="table">
                <colgroup>
                    {Array.from({ length: count }, (_, i) => (
                        <col key={i} />
                    ))}
                </colgroup>
                {columns.length > 0 && (
                    <thead>
                        <tr>
                            {columns.map((col, i) => (
                                <th key={i} scope="col">
                                    {comparison && i > 0 ? (
                                        <>
                                            <b>{col}</b>
                                            {(fr ? ["", "Plus", "Moins", "Égalité"] : ["", "More", "Less", "Equal"])[i]}
                                        </>
                                    ) : (
                                        nb(col)
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                )}
                <tbody>
                    {rows.map((row) => (
                        <tr key={row._key}>{row.cells?.map((value, j) => cell(row, j, value))}</tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

function KeyPhrases({ groups, illustration, lang }: { groups: FideWordGroup[]; illustration?: string | null; lang: LessonLang }) {
    const t = UI[lang];
    const { toggle, stop, playingId } = useLessonAudio();
    const [index, setIndex] = useState(0);
    // Un exemple par groupe. Le texte doit correspondre exactement à l’enregistrement.
    const phrases = groups.flatMap((group) => {
        const words = group.words?.filter((word) => word.audio && word.fr) ?? [];
        const word = words.find((w) => (w.audioReadsExample && w.example) || /[.!?]$/.test(w.fr)) ?? words[0];
        return word ? [word] : [];
    });
    const word = phrases[index];
    if (!word) return illustration ? <Image src={illustration} width={156} height={156} unoptimized alt="" className="fl-illustration" /> : null;
    const id = "phrase-" + word._key;
    const turn = (by: number) => {
        stop();
        setIndex((index + by + phrases.length) % phrases.length);
    };
    const listening = playingId === id;
    const text = word.audioReadsExample && word.example ? word.example : word.fr;
    return (
        <div className="fl-feature">
            <div>
                <div className="fl-feature-label">
                    <Star fill="white" size={21} />
                    {t.phrase}
                </div>
                <p className="fl-quote" lang="fr" aria-live="polite">
                    « {nb(text).replace(/(\p{L})-(?=\p{L})/gu, "$1‑")} »
                </p>
                <div className="fl-controls">
                    <button type="button" className="fl-btn" onClick={() => toggle(word.audio, id)}>
                        {listening ? <Square size={16} fill="currentColor" /> : <Volume2 size={20} />}
                        {listening ? t.stop : t.listen}
                    </button>
                    {phrases.length > 1 && (
                        <>
                            <button className="fl-round" type="button" aria-label={t.previousPhrase} onClick={() => turn(-1)}>
                                <ChevronLeft size={21} />
                            </button>
                            <span>
                                {index + 1} / {phrases.length}
                            </span>
                            <button className="fl-round" type="button" aria-label={t.nextPhrase} onClick={() => turn(1)}>
                                <ChevronRight size={21} />
                            </button>
                        </>
                    )}
                </div>
            </div>
            {illustration && <Image src={illustration} unoptimized alt="" width={240} height={240} />}
        </div>
    );
}

function topicIcon(title: string) {
    if (/retard|horaire/i.test(title)) return Clock3;
    if (/reporter|annuler|déplacer/i.test(title)) return CalendarClock;
    if (/téléphon|appeler|prendre un rendez-vous/i.test(title)) return Phone;
    if (/\bdates?\b|rendez-vous/i.test(title)) return CalendarCheck;
}

export function LessonSummary({
    blocks,
    lang,
    illustration,
    groups,
}: {
    illustration?: string | null;
    groups: FideWordGroup[];
    blocks: FideSummaryBlock[];
    lang: LessonLang;
}) {
    const t = UI[lang];
    const rootRef = useRef<HTMLElement | null>(null);
    const tooltip = useGlossTooltip(rootRef);
    const tables = blocks.filter((b): b is FideDiagramTable => b._type === "fideDiagramTable");
    const sections = blocks.filter((b) => b._type === "fideSummarySection");
    const [open, setOpen] = useState(() => new Set(sections.length ? [sections[0]._key] : []));
    const all = open.size === sections.length;
    const hasGloss = sections.some((section) =>
        pickArray<FideRichText>(section, "body", lang)?.some((block) => block.markDefs?.some((mark) => mark._type === "gloss")),
    );
    const situations = sections.length > 1 && sections.every((section) => topicIcon(section.title_fr ?? ""));
    const title = situations ? t.situations(sections.length) : t.summaryTitle;
    return (
        <section className="fl-sec fl-c-yellow" id="resume" aria-labelledby="fl-h-resume" ref={rootRef}>
            <KeyPhrases groups={groups} lang={lang} illustration={illustration} />
            <div className="fl-heading">
                <h2 id="fl-h-resume">{title}</h2>
                {sections.length > 1 && (
                    <button type="button" className="fl-secondary" onClick={() => setOpen(new Set(all ? [] : sections.map((b) => b._key)))}>
                        {all ? <ChevronsDownUp size={18} /> : <ChevronsUpDown size={18} />}
                        {all ? t.collapse : t.expand}
                    </button>
                )}
            </div>
            {hasGloss && (
                <p className="fl-help">
                    <Languages size={18} />
                    {t.summaryHelp}
                </p>
            )}
            <div className="fl-board fp">
                {blocks.map((block, i) => {
                    switch (block._type) {
                        case "fideSummarySection": {
                            const expanded = open.has(block._key);
                            // Des icônes seulement si chaque rubrique en a une, sinon des numéros partout.
                            const Icon = situations ? topicIcon(block.title_fr ?? "") : undefined;
                            const id = "fl-topic-" + block._key;
                            return (
                                <div className={`fl-topic fl-c-${block.color ?? "yellow"}`} key={block._key}>
                                    <h3>
                                        <button
                                            type="button"
                                            className="fl-disclosure"
                                            aria-expanded={expanded}
                                            aria-controls={id}
                                            onClick={() => {
                                                const next = new Set(open);
                                                if (expanded) next.delete(block._key);
                                                else next.add(block._key);
                                                setOpen(next);
                                            }}
                                        >
                                            <span className="fl-badge">{Icon ? <Icon /> : sections.indexOf(block) + 1}</span>
                                            {nb(pick(block, "title", lang))}
                                            <ChevronDown size={20} />
                                        </button>
                                    </h3>
                                    <div id={id} hidden={!expanded}>
                                        <Rich value={pickArray<FideRichText>(block, "body", lang)} />
                                    </div>
                                </div>
                            );
                        }
                        case "fideSummaryCallout":
                            return (
                                <Callout
                                    key={block._key}
                                    block={block}
                                    lang={lang}
                                    wide={blocks[i - 1]?._type !== block._type && blocks[i + 1]?._type !== block._type}
                                />
                            );
                        case "fideDiagramDialogue":
                            return <DialogueDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramSteps":
                            return <StepsDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramTimeline":
                            return <TimelineDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramTable":
                            return block === tables[0] ? <TableDiagram tables={tables} key={block._key} lang={lang} /> : null;
                    }
                })}
            </div>
            {tooltip}
        </section>
    );
}

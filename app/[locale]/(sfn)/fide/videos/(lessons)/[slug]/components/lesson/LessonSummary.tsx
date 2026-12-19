"use client";

import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FideDiagramDialogue, FideDiagramSteps, FideDiagramTable, FideDiagramTimeline, FideRichText, FideSummaryBlock, FideSummaryCallout, LessonLang } from "@/app/types/fide/lesson";
import { useLessonAudio } from "./LessonAudio";
import { ICONS, PartHead } from "./LessonPart";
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
        root.addEventListener("pointerover", over);
        root.addEventListener("pointerout", out);
        document.addEventListener("click", click);
        root.addEventListener("focusin", focusIn);
        root.addEventListener("focusout", focusOut);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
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

/* ---------- Icône ---------- */

export const PlayIcon = ({ playing }: { playing?: boolean }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4.5v15l12.5-7.5z" />}
    </svg>
);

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
    const [lit, setLit] = useState<number[]>([]);
    const [running, setRunning] = useState(false);
    const token = useRef(0);
    const playlist = (block.playlist ?? []).filter((line) => !!line.audio);
    const myId = `dialogue-${block._key}`;

    // Un autre son démarre : on arrête le dialogue
    useEffect(() => {
        if (running && playingId && !playingId.startsWith(myId)) {
            token.current++;
            setRunning(false);
            setLit([]);
        }
    }, [playingId, running, myId]);

    const start = () => {
        if (running) {
            token.current++;
            stop();
            setRunning(false);
            setLit([]);
            return;
        }
        const run = ++token.current;
        setRunning(true);
        const next = (i: number) => {
            if (run !== token.current) return;
            if (i >= playlist.length) {
                setLit([]);
                setRunning(false);
                return;
            }
            setLit((playlist[i].highlight ?? []).map((n) => n - 1));
            play(playlist[i].audio, `${myId}-${i}`, {
                onEnded: () => window.setTimeout(() => next(i + 1), 450),
            });
        };
        next(0);
    };
    const playing = running;

    let n = 0;
    return (
        <div className="fl-diagram fl-panel">
            {/* Un appel téléphonique : l'icône de téléphone devant le titre */}
            <DiagramHead block={block} lang={lang} icon={/t[ée]l[ée]phon|appel/i.test(block.title_fr ?? "") ? ICONS.phone : undefined} />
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
                        <div key={step._key} className={`fl-line${step.side === "right" ? " fl-right" : ""}${lit.includes(i) ? " fl-playing" : ""}`}>
                            {num !== null && <span className="fl-num">{num}</span>}
                            <div className="fl-what">{nb(pick(step, "label", lang))}</div>
                            <q lang="fr">{nb(step.text || "")}</q>
                        </div>
                    );
                })}
            </div>
            {playlist.length > 0 && (
                <div className="fl-diagram-play">
                    <button type="button" className="fl-btn" onClick={start} aria-pressed={playing}>
                        <PlayIcon playing={playing} />
                        <span>{playing ? t.stop : t.listenCall}</span>
                    </button>
                </div>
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

function TableDiagram({ block, lang }: { block: FideDiagramTable; lang: LessonLang }) {
    const columns = pickArray<string[]>(block, "columns", lang) ?? [];
    const rows = block.rows ?? [];
    // Trois colonnes ou plus avec des textes longs : sur téléphone, chaque ligne devient un petit bloc.
    const count = Math.max(0, ...rows.map((row) => row.cells?.length ?? 0));
    const widest = Array.from({ length: count }, (_, i) => Math.max(...rows.map((row) => row.cells?.[i]?.length ?? 0)));
    const stacked = count >= 3 && widest.reduce((a, b) => a + b, 0) > 55;
    return (
        <div className="fl-diagram">
            <DiagramHead block={block} lang={lang} />
            <div className="fl-table-wrap fl-diagram-body">
                <table className={`fl-table${stacked ? " fl-stack" : ""}`} role="table">
                    {columns.length > 0 && (
                        <thead role="rowgroup">
                            <tr role="row">
                                {columns.map((c, i) => (
                                    <th key={i} scope="col" role="columnheader">
                                        {nb(c)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                    )}
                    <tbody lang="fr" role="rowgroup">
                        {rows.map((row) => (
                            <tr key={row._key} role="row">
                                {(row.cells ?? []).map((cell, i) => {
                                    // Libellé traduit dans la version anglaise ; les exemples restent en français.
                                    const en = lang === "en" ? row.cells_en?.[i] : undefined;
                                    const shown = en?.trim() ? en : cell;
                                    return (
                                        <td key={i} role="cell" data-label={columns[i] ?? ""} lang={shown !== cell ? "en" : undefined}>
                                            {/* Un seul élément : sur téléphone, la cellule est une petite grille (libellé + texte) */}
                                            <span>
                                                <Inline text={shown} />
                                            </span>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ---------- Section Résumé ---------- */

/** Les fiches et les encadrés vont par deux. Celui qui reste seul à la fin d'une suite prend toute la largeur. */
function isAlone(blocks: FideSummaryBlock[], index: number) {
    const type = blocks[index]._type;
    let first = index;
    while (blocks[first - 1]?._type === type) first--;
    return (index - first) % 2 === 0 && blocks[index + 1]?._type !== type;
}

export function LessonSummary({ blocks, lang, illustration }: { illustration?: string | null; blocks: FideSummaryBlock[]; lang: LessonLang }) {
    const t = UI[lang];
    const rootRef = useRef<HTMLElement | null>(null);
    const tooltip = useGlossTooltip(rootRef);

    return (
        <section className="fl-sec fl-c-yellow" id="resume" aria-labelledby="fl-h-resume" ref={rootRef}>
            <PartHead part="resume" headingId="fl-h-resume" title={t.summaryTitle} help={t.summaryHelp}
                art={illustration && <Image alt="" src={illustration} unoptimized width={156} height={156} className="w-full h-full object-contain" />} />

            <div className="fl-board" lang={lang}>
                {blocks.map((block, i) => {
                    switch (block._type) {
                        case "fideSummarySection":
                            return (
                                <div className={`fl-sheet fl-topic fl-c-${block.color ?? "yellow"}${isAlone(blocks, i) ? " fl-wide" : ""}`} key={block._key}>
                                    <h3>{nb(pick(block, "title", lang))}</h3>
                                    <Rich value={pickArray<FideRichText>(block, "body", lang)} />
                                </div>
                            );
                        case "fideSummaryCallout":
                            return <Callout key={block._key} block={block} lang={lang} wide={isAlone(blocks, i)} />;
                        case "fideDiagramDialogue":
                            return <DialogueDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramSteps":
                            return <StepsDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramTimeline":
                            return <TimelineDiagram key={block._key} block={block} lang={lang} />;
                        case "fideDiagramTable":
                            return <TableDiagram key={block._key} block={block} lang={lang} />;
                        default:
                            return null;
                    }
                })}
            </div>
            {tooltip}
        </section>
    );
}

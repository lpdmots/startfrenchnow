"use client";

import "./fideLesson.css";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { saveFideLessonExercise } from "@/app/serverActions/fideLessonActions";
import { useFideLessonStore } from "@/app/stores/fideLessonStore";
import type { FideChapter, FideLesson, FideLessonResults, LessonLang } from "@/app/types/fide/lesson";
import { LessonAudioProvider, useLessonAudio } from "./LessonAudio";
import { LessonCards } from "./LessonCards";
import { LessonExercises, summarizeResults } from "./LessonExercises";
import { ArrowLeftRight, ArrowRight, BookOpen, ChevronDown, Layers, ListChecks, ListVideo, MessagesSquare } from "lucide-react";
import { LessonSummary } from "./LessonSummary";
import { LessonWords } from "./LessonWords";
import { nb, pick, toSeconds, UI } from "./lessonUtils";

type VideoRef = React.MutableRefObject<HTMLVideoElement | null>;

/* ---------- Chapitres cliquables ---------- */

function LessonChapters({ chapters, lang, videoRef, seek }: { chapters: FideChapter[]; lang: LessonLang; videoRef: VideoRef; seek: (s: number) => void }) {
    const t = UI[lang];
    const [current, setCurrent] = useState(0);
    const [open, setOpen] = useState(false);
    const starts = useMemo(() => chapters.map((c) => toSeconds(c.start)), [chapters]);

    useEffect(() => {
        const el = videoRef.current;
        if (!el) return;
        const update = () => {
            const now = el.currentTime || 0;
            let idx = 0;
            starts.forEach((s, i) => {
                if (s <= now + 0.25) idx = i;
            });
            setCurrent(idx);
        };
        update();
        el.addEventListener("timeupdate", update);
        el.addEventListener("seeked", update);
        return () => {
            el.removeEventListener("timeupdate", update);
            el.removeEventListener("seeked", update);
        };
    }, [videoRef, starts]);

    return (
        <>
            <button type="button" className="fl-chap-toggle" aria-expanded={open} aria-controls="fl-chap-list" onClick={() => setOpen(!open)}>
                <ListVideo size={21} />
                {t.chapterCount(chapters.length)}
                <ChevronDown size={16} />
            </button>
            <ol className="fl-chapters" id="fl-chap-list" hidden={!open} aria-label={t.chapters}>
                {chapters.map((chapter, i) => (
                    <li key={chapter._key}>
                        <button
                            type="button"
                            aria-current={i === current}
                            onClick={() => {
                                setOpen(false);
                                seek(starts[i]);
                            }}
                        >
                            <time>{chapter.start}</time>
                            <span>{nb(pick(chapter, "title", lang))}</span>
                        </button>
                    </li>
                ))}
            </ol>
        </>
    );
}

const parts = {
    resume: { icon: BookOpen, color: "yellow" },
    mots: { icon: MessagesSquare, color: "blue" },
    exercices: { icon: ListChecks, color: "purple" },
    cartes: { icon: Layers, color: "green" },
};
type PartId = keyof typeof parts;
type Tab = { id: PartId; label: string; badge?: string };

function LessonTitle({ title }: { title: string }) {
    const split = title.search(/\S+(?:\s+[?!])?\s*$/);
    if (split < 0) return <h1>{title}</h1>;
    return (
        <h1>
            {title.slice(0, split)}
            <em>{title.slice(split)}</em>
        </h1>
    );
}

interface Props {
    title: string;
    levels?: string[];
    duration?: number;
    watched: React.ReactNode;
    lesson: FideLesson;
    illustration?: string | null;
    postId: string;
    locale: LessonLang;
    /** Élève avec le Pack : les résultats sont enregistrés. */
    canSave: boolean;
    initialResults: FideLessonResults;
    videoRef: VideoRef;
}

function LessonHeader({
    title,
    levels,
    duration,
    watched,
    children,
}: Pick<Props, "title" | "levels" | "duration" | "watched"> & { children?: React.ReactNode }) {
    const seconds = Math.round(duration ?? 0);
    return (
        <>
            <div className="fl-meta">
                <b>Pack FIDE</b>
                {levels?.length ? <span>{levels.join(" – ").toUpperCase()}</span> : null}
                {seconds > 0 && (
                    <span>
                        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
                    </span>
                )}
                {children}
                {watched}
            </div>
            <LessonTitle title={title} />
        </>
    );
}

export function VideoOnlyHeader(props: Pick<Props, "title" | "levels" | "duration" | "watched" | "locale">) {
    return (
        <div className="fl-root" lang={props.locale}>
            <LessonHeader {...props} />
        </div>
    );
}

export default function FideLessonView(props: Props) {
    return (
        <LessonAudioProvider videoRef={props.videoRef}>
            <FideLessonInner {...props} />
        </LessonAudioProvider>
    );
}

function FideLessonInner({ title, levels, duration, watched, lesson, illustration, postId, locale, canSave, initialResults, videoRef }: Props) {
    const [lang, setLang] = useState<LessonLang>(locale);
    const [results, setResults] = useState<FideLessonResults>(initialResults);
    const setOneStat = useFideLessonStore((s) => s.setOne);
    const { stop } = useLessonAudio();
    useEffect(() => {
        const video = videoRef.current;
        video?.addEventListener("play", stop);
        return () => video?.removeEventListener("play", stop);
    }, [videoRef, stop]);

    const t = UI[lang];

    useEffect(() => setLang(locale), [locale]);

    // Changer de langue change la hauteur des textes : on garde à sa place le passage que l'on est en train de lire.
    const rootRef = useRef<HTMLDivElement | null>(null);
    const keep = useRef<{ el: Element; top: number } | null>(null);
    const changeLang = useCallback((next: LessonLang) => {
        const reading = [...(rootRef.current?.querySelectorAll(".fl-topic, .fp-paper, .fl-sheet, .fl-callout, .fl-diagram, .fl-deck") ?? [])].find(
            (el) => el.getBoundingClientRect().bottom > 80,
        );
        keep.current = reading && window.scrollY > 0 ? { el: reading, top: reading.getBoundingClientRect().top } : null;
        setLang(next);
    }, []);
    useLayoutEffect(() => {
        const restore = () => {
            if (!keep.current) return;
            const { el, top } = keep.current;
            window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
        };
        restore();
        // Seconde passe : certains navigateurs corrigent aussi la position de leur côté.
        const frame = requestAnimationFrame(() => {
            restore();
            keep.current = null;
        });
        return () => cancelAnimationFrame(frame);
    }, [lang]);

    const chapters = lesson.chapters ?? [];
    const summary = lesson.summary ?? [];
    const wordGroups = useMemo(() => (lesson.wordGroups ?? []).filter((g) => g.words?.length), [lesson.wordGroups]);
    const exercises = useMemo(() => lesson.exercises ?? [], [lesson.exercises]);
    const cardWords = useMemo(() => wordGroups.flatMap((g) => g.words ?? []).filter((w) => w.inCards !== false && w.fr && w.en), [wordGroups]);
    const showCards = lesson.cards?.show !== false && cardWords.length > 0;
    const wordCount = wordGroups.reduce((n, g) => n + (g.words?.length ?? 0), 0);
    const stats = summarizeResults(exercises, results);

    const seek = useCallback(
        (seconds: number) => {
            const el = videoRef.current;
            if (!el) return;
            stop();
            el.currentTime = seconds;
            el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
            el.play().catch(() => {});
        },
        [videoRef, stop],
    );

    // Sommaire du Pack : calculé ici à partir des résultats de la page (les réponses du serveur
    // peuvent arriver dans le désordre quand deux exercices finissent presque en même temps)
    useEffect(() => {
        if (canSave && exercises.length) setOneStat(postId, summarizeResults(exercises, results));
    }, [canSave, exercises, results, postId, setOneStat]);

    // Les enregistrements partent l'un après l'autre : deux exercices finis presque en même temps
    // écrivaient dans le même document élève et l'un des deux scores pouvait se perdre.
    const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
    const onResult = useCallback(
        (key: string, score: number) => {
            setResults((prev) => ({ ...prev, [key]: Math.max(prev[key] ?? 0, score) }));
            if (!canSave) return;
            const save = async () => {
                for (let attempt = 0; attempt < 3; attempt++) {
                    const res = await saveFideLessonExercise({ postId, exerciseKey: key, score }).catch(() => null);
                    if (res?.ok) return;
                    await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
                }
            };
            saveQueue.current = saveQueue.current.then(save, save);
        },
        [canSave, postId],
    );

    const tabs = [
        summary.length ? { id: "resume" as const, label: t.tabs.summary } : null,
        wordCount ? { id: "mots" as const, label: t.tabs.words, badge: String(wordCount) } : null,
        exercises.length ? { id: "exercices" as const, label: t.tabs.exercises, badge: `${stats.done}/${stats.total}` } : null,
        showCards ? { id: "cartes" as const, label: t.tabs.cards, badge: String(cardWords.length) } : null,
    ].filter(Boolean) as Tab[];

    const [selected, setSelected] = useState<PartId>();
    const active = selected ?? tabs[0]?.id;
    const next = tabs[tabs.findIndex((tab) => tab.id === active) + 1];
    const menuRef = useRef<HTMLDivElement>(null);
    const show = useCallback(
        (id: PartId, scroll: boolean) => {
            stop();
            setSelected(id);
            if (scroll) requestAnimationFrame(() => menuRef.current?.scrollIntoView({ block: "start" }));
        },
        [stop],
    );
    useEffect(() => {
        function fromHash() {
            const hash = window.location.hash.slice(1);
            const id = (Object.keys(parts) as PartId[]).find((part) => part === hash);
            if (id && menuRef.current?.querySelector(`#${id}`)) show(id, true);
            else if (!hash) {
                stop();
                setSelected(undefined);
            }
        }
        fromHash();
        window.addEventListener("hashchange", fromHash);
        return () => window.removeEventListener("hashchange", fromHash);
    }, [show, stop]);
    function choose(id: PartId) {
        const scrolled = (menuRef.current?.getBoundingClientRect().top ?? 1) <= 0;
        if (active !== id) history.pushState(null, "", "#" + id);
        show(id, scrolled);
    }
    return (
        <div className="fl-root" lang={lang} ref={rootRef}>
            {lesson.isTest && <p className="fl-test">{t.testBanner}</p>}
            <LessonHeader title={title} duration={duration} levels={levels} watched={watched}>
                {chapters.length > 0 && <LessonChapters chapters={chapters} lang={lang} videoRef={videoRef} seek={seek} />}
            </LessonHeader>
            {tabs.length > 0 && (
                <div className="fl-work" ref={menuRef}>
                    <nav className="fl-tabs" aria-label={t.tabsLabel}>
                        {tabs.map(({ id, label, badge }) => {
                            const { icon: Icon, color } = parts[id];
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className={`fl-tab fl-c-${color}`}
                                    aria-current={active === id ? "page" : undefined}
                                    aria-controls={id}
                                    onClick={() => choose(id)}
                                >
                                    <Icon size={20} />
                                    {label}
                                    {badge && <small>{badge}</small>}
                                </button>
                            );
                        })}
                        <div className="fl-lang" role="group" aria-label={t.langGroup}>
                            {(["fr", "en"] as const).map((l) => (
                                <button
                                    type="button"
                                    key={l}
                                    lang={l}
                                    aria-label={l === "fr" ? "Français" : "English"}
                                    aria-pressed={lang === l}
                                    onClick={() => changeLang(l)}
                                >
                                    {l.toUpperCase()}
                                </button>
                            ))}
                            <button
                                type="button"
                                className="fl-swap"
                                aria-label={lang === "fr" ? "Passer en anglais" : "Switch to French"}
                                onClick={() => changeLang(lang === "fr" ? "en" : "fr")}
                            >
                                {lang.toUpperCase()}
                                <ArrowLeftRight size={14} />
                            </button>
                        </div>
                    </nav>
                    {/* Garder les parties montées préserve les réponses, la recherche et la carte courante. */}
                    {summary.length > 0 && (
                        <div hidden={active !== "resume"}>
                            <LessonSummary illustration={illustration} blocks={summary} groups={wordGroups} lang={lang} />
                        </div>
                    )}
                    {wordCount > 0 && (
                        <div hidden={active !== "mots"}>
                            <LessonWords groups={wordGroups} lang={lang} />
                        </div>
                    )}
                    {exercises.length > 0 && (
                        <div hidden={active !== "exercices"}>
                            <LessonExercises
                                active={active === "exercices"}
                                cards={showCards ? () => choose("cartes") : undefined}
                                exercises={exercises}
                                lang={lang}
                                results={results}
                                canSave={canSave}
                                onResult={onResult}
                                seek={seek}
                            />
                        </div>
                    )}
                    {showCards && (
                        <div hidden={active !== "cartes"}>
                            <LessonCards words={cardWords} shuffle={!!lesson.cards?.shuffle} lang={lang} />
                        </div>
                    )}
                    {next && active !== "exercices" && (
                        <div className="fl-next">
                            <button
                                type="button"
                                className="fl-btn"
                                onClick={() => {
                                    choose(next.id);
                                    menuRef.current?.querySelector<HTMLButtonElement>(`[aria-controls="${next.id}"]`)?.focus({ preventScroll: true });
                                }}
                            >
                                {t.next[next.id]}
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

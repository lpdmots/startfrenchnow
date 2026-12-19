"use client";

import "./fideLesson.css";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { saveFideLessonExercise } from "@/app/serverActions/fideLessonActions";
import { useFideLessonStore } from "@/app/stores/fideLessonStore";
import type { FideChapter, FideLesson, FideLessonResults, LessonLang } from "@/app/types/fide/lesson";
import { LessonAudioProvider, useLessonAudio } from "./LessonAudio";
import { LessonCards } from "./LessonCards";
import { LessonExercises, summarizeResults } from "./LessonExercises";
import type { PartId } from "./LessonPart";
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
        el.addEventListener("timeupdate", update);
        el.addEventListener("seeked", update);
        return () => {
            el.removeEventListener("timeupdate", update);
            el.removeEventListener("seeked", update);
        };
    }, [videoRef, starts]);

    return (
        <nav className="fl-chapters" aria-label={t.chapters}>
            <h2>
                <button type="button" className="fl-chap-toggle" aria-expanded={open} aria-controls="fl-chap-list" onClick={() => setOpen((o) => !o)}>
                    <span className="fl-chap-title">{t.chapters}</span>
                    {!open && (
                        <span className="fl-chap-now">
                            <time>{chapters[current]?.start}</time> {nb(pick(chapters[current], "title", lang))}
                        </span>
                    )}
                    <span className="fl-chap-more">
                        <span>{open ? t.hideChapters : t.seeAllChapters(chapters.length)}</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </span>
                </button>
            </h2>
            <ol id="fl-chap-list" hidden={!open}>
                {chapters.map((chapter, i) => (
                    <li key={chapter._key}>
                        <button type="button" aria-current={i === current} onClick={() => seek(starts[i])}>
                            <time>{chapter.start}</time>
                            <span>{nb(pick(chapter, "title", lang))}</span>
                        </button>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

/* ---------- Menu collant ---------- */

type TabId = PartId;
const TAB_COLORS: Record<TabId, string> = { resume: "fl-c-yellow", mots: "fl-c-blue", exercices: "fl-c-purple", cartes: "fl-c-green" };

const LANGS: Array<{ id: LessonLang; label: string }> = [
    { id: "fr", label: "Français" },
    { id: "en", label: "English" },
];

function LessonTabs({ tabs, lang, onLangChange }: { tabs: Array<{ id: TabId; label: string; badge?: string }>; lang: LessonLang; onLangChange: (lang: LessonLang) => void }) {
    const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "resume");

    useEffect(() => {
        const onScroll = () => {
            let cur: TabId = tabs[0]?.id ?? "resume";
            for (const tab of tabs) {
                const el = document.getElementById(tab.id);
                if (el && el.getBoundingClientRect().top <= 140) cur = tab.id;
            }
            const last = tabs[tabs.length - 1];
            const lastEl = last ? document.getElementById(last.id) : null;
            if (lastEl && lastEl.getBoundingClientRect().bottom <= window.innerHeight + 4 && window.scrollY > 0 && lastEl.getBoundingClientRect().top < window.innerHeight * 0.6) cur = last.id;
            setActive(cur);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [tabs]);

    return (
        <nav className="fl-tabs" aria-label={UI[lang].tabsLabel}>
            <ul>
                {tabs.map((tab) => (
                    <li key={tab.id}>
                        <a
                            href={`#${tab.id}`}
                            aria-current={active === tab.id}
                            className={TAB_COLORS[tab.id]}
                            onClick={(e) => {
                                e.preventDefault();
                                document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                                history.replaceState(null, "", `#${tab.id}`);
                            }}
                        >
                            {tab.label}
                            {tab.badge !== undefined && <small>{tab.badge}</small>}
                        </a>
                    </li>
                ))}
            </ul>
            <div className="fl-lang" role="group" aria-label={UI[lang].langGroup}>
                {LANGS.map(({ id, label }) => (
                    <button type="button" key={id} aria-pressed={lang === id} aria-label={label} onClick={() => onLangChange(id)} lang={id}>
                        {/* Version courte sur téléphone : le menu doit tenir sur une ligne */}
                        <span className="fl-long">{label}</span>
                        <span className="fl-brief">{id.toUpperCase()}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
}

/* ---------- Page de leçon ---------- */

interface Props {
    lesson: FideLesson;
    illustration?: string | null;
    postId: string;
    locale: LessonLang;
    /** Élève avec le Pack : les résultats sont enregistrés. */
    canSave: boolean;
    initialResults: FideLessonResults;
    videoRef: VideoRef;
}

export default function FideLessonView(props: Props) {
    return (
        <LessonAudioProvider>
            <FideLessonInner {...props} />
        </LessonAudioProvider>
    );
}

function FideLessonInner({ lesson, illustration, postId, locale, canSave, initialResults, videoRef }: Props) {
    const [lang, setLang] = useState<LessonLang>(locale);
    const [results, setResults] = useState<FideLessonResults>(initialResults);
    const setOneStat = useFideLessonStore((s) => s.setOne);
    const { stop } = useLessonAudio();
    const t = UI[lang];

    useEffect(() => setLang(locale), [locale]);

    // Changer de langue change la hauteur des textes : on garde à sa place le passage que l'on est en train de lire.
    const rootRef = useRef<HTMLDivElement | null>(null);
    const keep = useRef<{ el: Element; top: number } | null>(null);
    const changeLang = useCallback((next: LessonLang) => {
        const reading = [...(rootRef.current?.querySelectorAll(".fl-band, .fl-sheet, .fl-callout, .fl-diagram, .fl-deck") ?? [])].find((el) => el.getBoundingClientRect().bottom > 80);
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
            el.scrollIntoView({ behavior: "smooth", block: "center" });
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
    ].filter(Boolean) as Array<{ id: TabId; label: string; badge?: string }>;

    return (
        <div className="fl-root" lang={lang} ref={rootRef}>
            {lesson.isTest && <p className="fl-test">{t.testBanner}</p>}
            {chapters.length > 0 && <LessonChapters chapters={chapters} lang={lang} videoRef={videoRef} seek={seek} />}
            {tabs.length > 0 && <LessonTabs tabs={tabs} lang={lang} onLangChange={changeLang} />}
            {summary.length > 0 && <LessonSummary illustration={illustration} blocks={summary} lang={lang} />}
            {wordCount > 0 && <LessonWords groups={wordGroups} lang={lang} />}
            {exercises.length > 0 && <LessonExercises exercises={exercises} lang={lang} results={results} canSave={canSave} onResult={onResult} seek={seek} />}
            {showCards && <LessonCards words={cardWords} shuffle={!!lesson.cards?.shuffle} lang={lang} />}
        </div>
    );
}

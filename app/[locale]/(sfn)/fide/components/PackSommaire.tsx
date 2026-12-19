"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Check, ChevronRight, Lock, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import { LEVELDATA } from "@/app/lib/constantes";
import { secondsToMinutes } from "@/app/lib/utils";
import { useSfnStore } from "@/app/stores/sfnStore";
import { useInitializePackFideWatched } from "@/app/hooks/lessons/useInitializePackFideWatched";
import { useInitializeFideLessonStats } from "@/app/hooks/lessons/useInitializeFideLessonStats";
import "./packSommaire.css";

/**
 * Sommaire du Pack FIDE au style du tableau de bord V5 : une ligne par module (rond numéroté,
 * leçons vues, durée), le module en cours ouvert, une ligne par leçon avec son action.
 * Remplacera CoursesAccordionClient dans les autres pages au fil de leur refonte.
 */
type Props = {
    locale: Locale;
    fidePackSommaire: FidePackSommaire;
    hasPack: boolean;
    /** Leçon à mettre en avant (la vidéo en cours sur le tableau de bord, la leçon ouverte sur sa page). */
    currentSlug?: string;
    /** La leçon mise en avant est commencée : « Reprendre », avec son avancement en % s'il est connu. */
    resume?: boolean;
    currentProgress?: number;
    /** Module ouvert si aucune leçon n'est mise en avant. */
    defaultModuleIndex?: number;
    linkPrefix?: string;
    lockedHref?: string;
    /** La leçon mise en avant est celle de la page ouverte : « En cours » au lieu de son action. */
    here?: boolean;
};

const TEXT = {
    fr: { watch: "Regarder", again: "Revoir", resume: "Reprendre", free: "Offert", locked: "Réservé au Pack", here: "En cours", exercises: "Exercices", lessons: (n: number) => (n > 1 ? "leçons" : "leçon") },
    en: { watch: "Watch", again: "Watch again", resume: "Resume", free: "Free", locked: "Pack only", here: "Playing", exercises: "Exercises", lessons: (n: number) => (n > 1 ? "lessons" : "lesson") },
};

export function PackSommaire({ locale, fidePackSommaire, hasPack, currentSlug, resume = false, currentProgress = 0, defaultModuleIndex = 0, linkPrefix = "/fide/videos/", lockedHref = "/fide/pack-fide#pack-pricing", here = false }: Props) {
    const t = TEXT[locale] ?? TEXT.fr;

    // Sans le Pack, on cache les leçons marquées comme invisibles hors accès.
    const modules = useMemo(
        () =>
            fidePackSommaire.packages
                .flatMap((p) => p.modules)
                .map((m) => ({ ...m, posts: hasPack ? m.posts : m.posts.filter((p) => !p.hideFromPackListingWithoutAccess) }))
                .filter((m) => m.posts.length > 0),
        [fidePackSommaire, hasPack]
    );

    useInitializePackFideWatched();
    const watchedVideos = useSfnStore((s) => s.watchedVideos);
    const lessonStats = useInitializeFideLessonStats(hasPack && linkPrefix === "/fide/videos/");
    // Les vues et les exercices arrivent du navigateur : rien avant le montage, pour un rendu serveur identique.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const watched = mounted ? watchedVideos : [];
    const stats = mounted ? lessonStats : {};

    const currentIndex = currentSlug ? modules.findIndex((m) => m.posts.some((p) => p.slug.current === currentSlug)) : -1;
    const openIndex = currentIndex >= 0 ? currentIndex : defaultModuleIndex;

    return (
        <div className="ps-root">
            {modules.map((mod, i) => {
                const seen = mod.posts.filter((p) => watched.includes(p._id)).length;
                const done = seen === mod.posts.length;
                const level = mod.level?.[0] && LEVELDATA[mod.level[0]]?.label;
                const duration = secondsToMinutes(mod.posts.reduce((a, p) => a + (p.durationSec ?? 0), 0));
                return (
                    <details key={mod._key} open={i === openIndex} className="ps-module">
                        <summary>
                            <span className="ps-num" aria-hidden>
                                {done ? <Check size={20} strokeWidth={2.4} /> : i + 1}
                            </span>
                            <b>
                                {mod.title}
                                {level && ` (${level})`}
                            </b>
                            <small suppressHydrationWarning>
                                {seen}/{mod.posts.length} {t.lessons(mod.posts.length)} · {duration}
                            </small>
                            <ChevronRight className="ps-chevron" size={20} aria-hidden />
                        </summary>
                        <ul>
                            {mod.posts.map((post) => {
                                const slug = post.slug.current;
                                const locked = !hasPack && !post.isPreview;
                                const isWatched = watched.includes(post._id);
                                const isCurrent = slug === currentSlug;
                                const exercises = stats[post._id];
                                const action = locked ? t.locked : isCurrent && here ? t.here : isCurrent && resume ? (currentProgress > 0 ? `${t.resume} · ${Math.round(currentProgress)} %` : t.resume) : isWatched ? t.again : t.watch;
                                return (
                                    <li key={slug}>
                                        <Link href={locked ? lockedHref : linkPrefix + slug} prefetch={false} className={clsx("ps-lesson", isCurrent && "ps-current", locked && "ps-locked")} aria-current={isCurrent ? "true" : undefined}>
                                            <span className="ps-icon" aria-hidden>
                                                {locked ? <Lock size={17} /> : isWatched ? <Check size={18} strokeWidth={2.4} /> : <Play size={15} fill="currentColor" />}
                                            </span>
                                            <span className="ps-title">
                                                {post.title}
                                                <small suppressHydrationWarning>
                                                    {secondsToMinutes(post.durationSec ?? 0)}
                                                    {!!exercises?.total && ` · ${t.exercises} ${exercises.done}/${exercises.total}`}
                                                </small>
                                            </span>
                                            {post.isPreview && !hasPack && <span className="ps-free">{t.free}</span>}
                                            <span className="ps-action" suppressHydrationWarning>
                                                {action}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </details>
                );
            })}
        </div>
    );
}

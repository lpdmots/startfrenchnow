import { ArrowUpRight, FileCheck2 } from "lucide-react";
import type { LessonLang } from "@/app/types/fide/lesson";
import { nb } from "./lessonUtils";

const OFFICIAL_URL = "https://fide-info.ch/fr/test/testfide";
const FIDE_CATEGORIES = new Set(["fide", "pack_fide"]);

const TEXT = {
    fr: {
        title: "Source officielle",
        body: "Les documents que je montre dans la vidéo viennent de la version d'exemple officielle du test fide. Elle est publiée par le Secrétariat fide pour le Secrétariat d'État aux migrations (SEM).",
        link: "Voir la page officielle du test fide",
    },
    en: {
        title: "Official source",
        body: "The documents I show in the video come from the official sample version of the fide test, published by the fide Secretariat on behalf of the State Secretariat for Migration (SEM).",
        link: "View the official fide test page",
    },
};

/** Mention de la source des documents FIDE, au style des encadrés du cours (sous la leçon). */
export function LessonSource({ lang, categories }: { lang: LessonLang; categories?: string[] }) {
    if (!categories?.some((c) => FIDE_CATEGORIES.has(c))) return null;
    const t = TEXT[lang];
    return (
        <div className="fl-root" lang={lang}>
            <aside className="fl-callout fl-source" aria-label={t.title}>
                <p className="fl-callout-label">
                    <span className="fl-badge">
                        <FileCheck2 />
                    </span>
                    {t.title}
                </p>
                <p>{nb(t.body)}</p>
                <a className="fl-link" href={OFFICIAL_URL} target="_blank" rel="noopener noreferrer">
                    {t.link}
                    <ArrowUpRight size={17} aria-hidden />
                </a>
            </aside>
        </div>
    );
}

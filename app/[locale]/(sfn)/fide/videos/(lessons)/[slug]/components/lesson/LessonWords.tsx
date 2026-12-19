"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import Image from "next/image";
import urlFor from "@/app/lib/urlFor";
import type { FideWordGroup, LessonLang } from "@/app/types/fide/lesson";
import { SayButton, useLessonAudio } from "./LessonAudio";
import { PartHead } from "./LessonPart";
import { nb, pick, stripAccents, UI } from "./lessonUtils";

const normalize = (s: string) => stripAccents(s.trim().toLowerCase().replaceAll("’", "'"));

export function LessonWords({ groups, lang }: { groups: FideWordGroup[]; lang: LessonLang }) {
    const t = UI[lang];
    const { playingId } = useLessonAudio();
    const [query, setQuery] = useState("");
    const term = normalize(query);
    const filtered = term
        ? groups
              .map((group) => ({ ...group, words: group.words?.filter((word) => normalize([word.fr, word.en, word.example].join(" ")).includes(term)) }))
              .filter((group) => group.words?.length)
        : groups;
    return (
        <section className="fl-sec fl-c-blue" id="mots" aria-labelledby="fl-h-mots">
            <PartHead headingId="fl-h-mots" title={t.wordsTitle}>
                <label className="fl-search">
                    <Search size={18} />
                    <input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
                </label>
            </PartHead>
            <p className="sr-only">{t.wordsHelp}</p>
            {!filtered.length && <p role="status">{t.noMatches}</p>}
            {filtered.map((group) => (
                <div className="fl-sheet fl-wgroup" key={group._key}>
                    {pick(group, "title", lang) && <h3>{nb(pick(group, "title", lang))}</h3>}
                    <ul className="fl-words">
                        {(group.words ?? []).map((word) => {
                            // Pendant la lecture, le surligneur montre le texte que l'on entend
                            const reading = playingId === `word-${word._key}`;
                            const readsExample = !!(word.audioReadsExample && word.example);
                            return (
                                <li key={word._key}>
                                    <SayButton
                                        audio={word.audio}
                                        id={`word-${word._key}`}
                                        label={`${t.listen}${lang === "fr" ? " : " : ": "}${readsExample ? word.example : word.fr}`}
                                    />
                                    <div>
                                        <div className="fl-fr" lang="fr">
                                            <span className={reading && !readsExample ? "fl-mark" : undefined}>{nb(word.fr)}</span>
                                        </div>
                                        <div className="fl-en" lang="en">
                                            {word.en}
                                        </div>
                                    </div>
                                    {word.example && (
                                        <div className="fl-wex" lang="fr">
                                            <span className={reading && readsExample ? "fl-mark" : undefined}>{nb(word.example)}</span>
                                        </div>
                                    )}
                                    {word.image?.asset && (
                                        <Image
                                            className="fl-wimg"
                                            src={urlFor(word.image).width(240).height(160).fit("crop").url()}
                                            width={102}
                                            height={68}
                                            alt={word.en}
                                        />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </section>
    );
}

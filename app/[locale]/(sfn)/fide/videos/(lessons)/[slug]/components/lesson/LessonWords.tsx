"use client";

import Image from "next/image";
import urlFor from "@/app/lib/urlFor";
import type { FideWordGroup, LessonLang } from "@/app/types/fide/lesson";
import { SayButton, useLessonAudio } from "./LessonAudio";
import { PartHead } from "./LessonPart";
import { nb, pick, UI } from "./lessonUtils";

export function LessonWords({ groups, lang }: { groups: FideWordGroup[]; lang: LessonLang }) {
    const t = UI[lang];
    const { playingId } = useLessonAudio();
    return (
        <section className="fl-sec fl-c-blue" id="mots" aria-labelledby="fl-h-mots">
            <PartHead part="mots" headingId="fl-h-mots" title={t.wordsTitle} help={t.wordsHelp} />
            {groups.map((group) => (
                <div className="fl-sheet fl-wgroup" key={group._key}>
                    {pick(group, "title", lang) && <h3>{nb(pick(group, "title", lang))}</h3>}
                    <ul className="fl-words">
                        {(group.words ?? []).map((word) => {
                            // Pendant la lecture, le surligneur montre le texte que l'on entend
                            const reading = playingId === `word-${word._key}`;
                            const readsExample = !!(word.audioReadsExample && word.example);
                            return (
                                <li key={word._key}>
                                    <SayButton audio={word.audio} id={`word-${word._key}`} label={`${t.listen}${lang === "fr" ? " : " : ": "}${readsExample ? word.example : word.fr}`} />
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
                                    {word.image?.asset && <Image className="fl-wimg" src={urlFor(word.image).width(240).height(160).fit("crop").url()} width={102} height={68} alt={word.en} />}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </section>
    );
}

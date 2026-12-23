"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Clock3, MonitorPlay, Volume2 } from "lucide-react";
import { fill, type HomeCopy } from "../copy";
import { SCENES, type Scene } from "../scenes";

/** La situation choisie est commune au comptoir du haut et à la comparaison des packs. Un seul son à la fois. */
type SceneState = { scene: Scene; choose: (key: string) => void; playing: string | null; play: (url: string) => void };
const SceneContext = createContext<SceneState | null>(null);
const useScene = () => useContext(SceneContext)!;

export function SceneProvider({ children }: { children: ReactNode }) {
    const [key, setKey] = useState("post");
    const [playing, setPlaying] = useState<string | null>(null);
    const audio = useRef<HTMLAudioElement | null>(null);

    const stop = useCallback(() => {
        audio.current?.pause();
        setPlaying(null);
    }, []);
    const play = useCallback((url: string) => {
        audio.current ??= new Audio();
        const player = audio.current;
        player.src = url;
        player.onended = player.onerror = () => setPlaying(null);
        setPlaying(url);
        player.play().catch(() => setPlaying(null));
    }, []);
    const choose = useCallback((next: string) => {
        stop();
        setKey(next);
    }, [stop]);
    useEffect(() => () => audio.current?.pause(), []);

    return <SceneContext.Provider value={{ scene: SCENES.find((s) => s.key === key)!, choose, playing, play }}>{children}</SceneContext.Provider>;
}

const useLang = () => (useLocale() === "fr" ? "fr" : "en");

/** Le comptoir : on touche une personne, elle dit sa phrase. */
export function Counter({ copy }: { copy: HomeCopy["hero"] }) {
    const { scene, choose, play, playing } = useScene();
    const lang = useLang();
    const list = useRef<HTMLUListElement>(null);
    const [touched, setTouched] = useState(false);

    // Sur téléphone, la personne choisie se place au milieu.
    useEffect(() => {
        const ul = list.current;
        const item = ul?.querySelector<HTMLElement>("[data-on]");
        if (ul && item && ul.scrollWidth > ul.clientWidth) {
            const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            ul.scrollTo({ left: item.offsetLeft - (ul.clientWidth - item.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
        }
    }, [scene.key]);

    return (
        <div className="ho-counter" data-touched={touched || undefined}>
            <div className="ho-alps" aria-hidden>
                <Image src="/images/home-opus/alpes.webp" alt="" width={2000} height={667} sizes="(max-width: 1000px) 1000px, 100vw" priority />
            </div>
            <ul ref={list} aria-label={copy.parade}>
                {SCENES.map((s, index) => {
                    const on = s.key === scene.key;
                    const phrase = s.phrases[0];
                    return (
                        <li key={s.key} data-on={on || undefined} style={{ "--i": index } as React.CSSProperties}>
                            <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => {
                                    setTouched(true);
                                    choose(s.key);
                                    play(phrase.audio);
                                }}
                            >
                                {on ? (
                                    <span className="ho-bubble" key={s.key} data-playing={playing === phrase.audio || undefined}>
                                        <span lang="fr">{fill(phrase.fr)}</span>
                                        <Volume2 size={20} aria-hidden />
                                        {lang === "en" ? <small>{phrase.en}</small> : null}
                                    </span>
                                ) : null}
                                <span className="ho-person">
                                    <Image src={s.person} alt="" width={s.size[0]} height={s.size[1]} sizes="(max-width: 800px) 60vw, 300px" priority={index > 1 && index < 5} />
                                </span>
                                <span className="ho-sign">
                                    <span>{s.name[lang]}</span>
                                    <span className="sr-only">. {copy.listen}</span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <p className="ho-hint">{copy.hint}</p>
        </div>
    );
}

export function SceneTabs({ label }: { label: string }) {
    const { scene, choose } = useScene();
    const lang = useLang();
    const bar = useRef<HTMLDivElement>(null);
    // Au téléphone, la situation choisie reste visible dans la bande.
    useEffect(() => {
        const box = bar.current;
        const tab = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (box && tab) box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2 });
    }, [scene.key]);
    return (
        <div className="ho-tabs" ref={bar} role="group" aria-label={label}>
            {SCENES.map((s) => (
                <button key={s.key} type="button" aria-pressed={s.key === scene.key} onClick={() => choose(s.key)}>
                    {s.name[lang]}
                </button>
            ))}
        </div>
    );
}

/** Ce que l'élève du Classique voit : la leçon, puis les phrases à écouter. */
export function LessonDemo({ copy }: { copy: HomeCopy["packs"]["classic"] }) {
    const { scene, play, playing } = useScene();
    const lang = useLang();
    return (
        <div className="ho-sheet ho-lesson">
            <div className="ho-lesson-top">
                <div>
                    <p className="ho-meta">
                        <MonitorPlay size={18} aria-hidden /> {copy.lesson}
                    </p>
                    <p className="ho-lesson-name">{scene.name[lang]}</p>
                    <p className="ho-meta">
                        <Clock3 size={18} aria-hidden /> {scene.minutes} {copy.minutes}
                    </p>
                </div>
                <Image key={scene.key} src={scene.person} alt="" width={scene.size[0]} height={scene.size[1]} sizes="240px" />
            </div>
            <ul>
                {scene.phrases.map((phrase) => (
                    <li key={phrase.audio}>
                        <button type="button" onClick={() => play(phrase.audio)} data-playing={playing === phrase.audio || undefined}>
                            <span className="ho-round">
                                <Volume2 size={20} aria-hidden />
                            </span>
                            <span>
                                <span className="sr-only">{copy.listen} : </span>
                                <b lang="fr">{fill(phrase.fr)}</b>
                                <small lang="en">{phrase.en}</small>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Ce que l'élève du Premium voit : l'écran de l'épreuve, avec la vraie consigne. */
export function ExamDemo({ copy }: { copy: HomeCopy["packs"]["premium"] }) {
    const { scene, play, playing } = useScene();
    const lang = useLang();
    const speaking = playing === scene.exam.audio;
    return (
        <div className="ho-sheet ho-exam">
            <p className="ho-exam-head">
                <b>{copy.exam}</b>
                <span>{copy.task}</span>
            </p>
            <Image key={scene.key} src={scene.exam.image} alt={scene.exam.alt[lang]} width={1536} height={1024} sizes="(max-width: 800px) 88vw, 560px" />
            <button type="button" className="ho-listen" onClick={() => play(scene.exam.audio)} data-playing={speaking || undefined}>
                <span className="ho-round">
                    <Volume2 size={20} aria-hidden />
                </span>
                <span aria-live="polite">{speaking ? copy.playing : copy.listen}</span>
                <i aria-hidden />
            </button>
        </div>
    );
}

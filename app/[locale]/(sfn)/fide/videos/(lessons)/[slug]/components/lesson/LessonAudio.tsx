"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { audioUrl } from "./lessonUtils";

// Un seul lecteur audio pour toute la leçon : lancer un son arrête le précédent.
type PlayOptions = { onEnded?: () => void };

interface LessonAudioApi {
    videoRef?: React.RefObject<HTMLVideoElement | null>;
    playingId: string | null;
    play: (key: string | undefined, id: string, options?: PlayOptions) => void;
    toggle: (key: string | undefined, id: string) => void;
    stop: () => void;
}

const LessonAudioContext = createContext<LessonAudioApi | null>(null);

export function LessonAudioProvider({ children, videoRef }: { children: React.ReactNode; videoRef?: React.RefObject<HTMLVideoElement | null> }) {
    const playerRef = useRef<HTMLAudioElement | null>(null);
    const endedRef = useRef<(() => void) | null>(null);
    const [playingId, setPlayingId] = useState<string | null>(null);

    useEffect(() => {
        const player = new Audio();
        player.preload = "none";
        playerRef.current = player;
        const onEnded = () => {
            setPlayingId(null);
            const cb = endedRef.current;
            endedRef.current = null;
            cb?.();
        };
        player.addEventListener("ended", onEnded);
        return () => {
            player.pause();
            player.removeEventListener("ended", onEnded);
            playerRef.current = null;
        };
    }, []);

    const stop = useCallback(() => {
        endedRef.current = null;
        playerRef.current?.pause();
        setPlayingId(null);
    }, []);

    const play = useCallback(
        (key: string | undefined, id: string, options?: PlayOptions) => {
            const player = playerRef.current;
            const src = audioUrl(key);
            if (!player || !src) return;
            videoRef?.current?.pause();
            player.pause();
            endedRef.current = options?.onEnded ?? null;
            player.src = src;
            setPlayingId(id);
            player.play().catch((error) => {
                if (error.name !== "AbortError") setPlayingId(null);
            });
        },
        [videoRef],
    );

    const toggle = useCallback(
        (key: string | undefined, id: string) => {
            if (playingId === id) stop();
            else play(key, id);
        },
        [play, stop, playingId],
    );

    const api = useMemo(() => ({ playingId, play, toggle, stop, videoRef }), [playingId, play, toggle, stop, videoRef]);
    return <LessonAudioContext.Provider value={api}>{children}</LessonAudioContext.Provider>;
}

export function useLessonAudio() {
    const ctx = useContext(LessonAudioContext);
    if (!ctx) throw new Error("useLessonAudio doit être utilisé dans LessonAudioProvider");
    return ctx;
}

export const SpeakerIcon = ({ size = 22 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3.5 9.2v5.6h3.6L12 19V5L7.1 9.2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M15.5 9a4.4 4.4 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
);

/** Bouton haut-parleur rond. */
export function SayButton({ audio, id, label, size }: { audio?: string; id: string; label: string; size?: number }) {
    const { playingId, toggle } = useLessonAudio();
    if (!audio) return <span className="fl-say-empty" aria-hidden="true" />;
    const on = playingId === id;
    return (
        <button
            type="button"
            className={`fl-say${on ? " fl-on" : ""}`}
            aria-label={label}
            aria-pressed={on}
            onClick={(e) => {
                e.stopPropagation();
                toggle(audio, id);
            }}
        >
            <SpeakerIcon size={size} />
        </button>
    );
}

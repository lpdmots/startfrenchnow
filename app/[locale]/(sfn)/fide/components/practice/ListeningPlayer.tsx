"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Calcul local, seulement pour la question affichée. Un fichier sans accès CORS
// reste lisible par le lecteur natif, avec une barre de progression simple.
async function waveform(src: string, signal: AbortSignal) {
    const response = await fetch(src, { signal });
    if (!response.ok) throw new Error("Audio");
    const buffer = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await response.arrayBuffer());
    const samples = buffer.getChannelData(0);
    const step = samples.length / 64;
    const peaks = Array.from({ length: 64 }, (_, i) => {
        let sum = 0;
        for (let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j++) sum += samples[j] ** 2;
        return Math.sqrt(sum / step);
    });
    const max = Math.max(...peaks) || 1;
    return { duration: buffer.duration, bars: peaks.map((x) => Math.max(7, Math.round(100 * (x / max) ** 0.61))) };
}

type Props = {
    src: string;
    lang: "fr" | "en";
    rate: number;
    setRate: (rate: number) => void;
    answered: boolean;
    autoStart?: boolean;
    videoRef?: React.RefObject<HTMLVideoElement | null>;
    onStart: () => void;
};

export function ListeningPlayer({ src, lang, rate, setRate, answered, autoStart, videoRef, onStart }: Props) {
    const fr = lang === "fr";
    const ref = useRef<HTMLAudioElement>(null);
    const [clip, setClip] = useState<Awaited<ReturnType<typeof waveform>>>();
    const [duration, setDuration] = useState(0);
    const [position, setPosition] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    const length = duration || clip?.duration || 0;
    useEffect(() => {
        const controller = new AbortController();
        waveform(src, controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) setClip(data);
            })
            .catch(() => {});
        const audio = ref.current!;
        const video = videoRef?.current;
        const pause = () => audio.pause();
        video?.addEventListener("play", pause);
        return () => {
            controller.abort();
            pause();
            video?.removeEventListener("play", pause);
        };
    }, [src, videoRef]);
    useEffect(() => {
        if (ref.current) ref.current.playbackRate = rate;
    }, [rate]);
    useEffect(() => {
        const audio = ref.current!;
        if (answered) {
            audio.pause();
            return;
        }
        if (!autoStart) return;
        const timer = setTimeout(() => audio.play().catch(() => {}), 250);
        return () => clearTimeout(timer);
    }, [answered, autoStart]);
    useEffect(() => {
        if (!playing) return;
        const audio = ref.current!;
        let id: number;
        const tick = () => {
            if (!audio.paused) {
                setPosition(audio.currentTime);
                id = requestAnimationFrame(tick);
            }
        };
        tick();
        return () => cancelAnimationFrame(id);
    }, [playing]);
    const toggle = () => {
        const audio = ref.current!;
        if (!audio.paused) return audio.pause();
        if (audio.error) audio.load();
        audio.playbackRate = rate;
        audio.play().catch((e) => {
            if (e.name !== "AbortError") setFailed(true);
        });
    };
    return (
        <div className="fp-wave">
            <audio
                ref={ref}
                src={src}
                preload="none"
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onPlay={() => {
                    onStart();
                    videoRef?.current?.pause();
                    setFailed(false);
                    setPlaying(true);
                }}
                onPause={() => setPlaying(false)}
                onError={() => setFailed(true)}
                onEnded={() => setPosition(0)}
            />
            <div className="fp-sound fp-row">
                <button type="button" className="fp-sound-btn" onClick={toggle} aria-label={playing ? "Pause" : fr ? "Écouter" : "Listen"}>
                    {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                </button>
                <div className="fp-timeline">
                    <div className="fp-bars" aria-hidden>
                        {(clip?.bars ?? Array(64).fill(10)).map((h, i) => (
                            <i key={i} className={length && i / 64 < position / length ? "fp-passed" : ""} style={{ height: h + "%" }} />
                        ))}
                    </div>
                    <input
                        type="range"
                        min="0"
                        max={length}
                        step="0.01"
                        value={position}
                        disabled={!length}
                        aria-label={fr ? "Position de lecture" : "Playback position"}
                        onChange={(e) => {
                            ref.current!.currentTime = +e.target.value;
                            setPosition(+e.target.value);
                        }}
                    />
                </div>
            </div>
            <div className="fp-speed fp-row">
                {[1, 0.75].map((r) => (
                    <button key={r} type="button" aria-pressed={rate === r} onClick={() => setRate(r)}>
                        {r === 1 ? "Normal" : fr ? "Au ralenti" : "Slow"}
                    </button>
                ))}
            </div>
            <Image src="/images/fide/dashboard/ecouter.webp" alt="" width={196} height={164} unoptimized />
            {failed && <span role="alert">{fr ? "Audio indisponible. Réessayez." : "Audio unavailable. Try again."}</span>}
        </div>
    );
}

"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Eye, Mic, Pause, Play, RotateCcw, Square } from "lucide-react";
import { demoContent, type OpusCopy } from "../../copy";
import { DemoFrame } from "./DemoFrame";

const content = demoContent.speaking;
const MAX_SECONDS = 60;
type State = "ready" | "asking" | "recording" | "done" | "denied";

export function SpeakingDemo({ copy }: { copy: OpusCopy["demo"] }) {
    const text = copy.speaking;
    const audio = useRef<HTMLAudioElement>(null);
    const recorder = useRef<MediaRecorder | null>(null);
    const mounted = useRef(true);
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [state, setState] = useState<State>("ready");
    const [seconds, setSeconds] = useState(0);
    const [recording, setRecording] = useState<string | null>(null);

    const stop = () => {
        if (recorder.current?.state === "recording") recorder.current.stop();
    };

    // Le micro s'éteint aussi quand on change d'onglet.
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            if (recorder.current?.state === "recording") recorder.current.stop();
        };
    }, []);
    useEffect(() => () => { if (recording) URL.revokeObjectURL(recording); }, [recording]);
    useEffect(() => {
        if (state !== "recording") return;
        const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
        return () => clearInterval(timer);
    }, [state]);
    useEffect(() => {
        if (state === "recording" && seconds >= MAX_SECONDS) stop();
    }, [seconds, state]);

    const record = async () => {
        audio.current?.pause();
        setState("asking");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const release = () => stream.getTracks().forEach((track) => track.stop());
            if (!mounted.current) return release();
            const chunks: Blob[] = [];
            const next = new MediaRecorder(stream);
            next.ondataavailable = (event) => chunks.push(event.data);
            next.onstop = () => {
                release();
                if (!mounted.current) return;
                setRecording(URL.createObjectURL(new Blob(chunks, { type: next.mimeType })));
                setState("done");
            };
            recorder.current = next;
            setSeconds(0);
            next.start();
            setState("recording");
        } catch {
            if (mounted.current) setState("denied");
        }
    };

    const toggle = () => {
        const player = audio.current;
        if (!player) return;
        if (player.paused) player.play().catch(() => setPlaying(false));
        else player.pause();
    };

    return (
        <DemoFrame
            title={text.title}
            part={`${text.part} · ${text.task}`}
            left={
                <>
                    <h4>{text.prompt}</h4>
                    <button type="button" className="mxo-listen" onClick={toggle} disabled={state === "recording"}>
                        <i aria-hidden>{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</i>
                        {playing ? text.listening : text.listen}
                        <span className="mxo-listen-bar" style={{ transform: `scaleX(${progress})` }} />
                    </button>
                    <audio
                        ref={audio}
                        src={content.audio}
                        preload="none"
                        onPlay={() => setPlaying(true)}
                        onPause={() => setPlaying(false)}
                        onEnded={() => setProgress(0)}
                        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime / (event.currentTarget.duration || 1))}
                    />
                    <details className="mxo-reveal">
                        <summary>
                            <Eye aria-hidden size={18} /> {text.showText}
                        </summary>
                        <p lang="fr">{content.text}</p>
                    </details>
                    <Image src={content.image} alt="" width={1536} height={1024} sizes="(min-width: 992px) 480px, 90vw" className="mxo-scene" />
                </>
            }
            right={
                <>
                    <h4>{text.answer}</h4>
                    {state === "recording" ? (
                        <div className="mxo-recording">
                            <div className="mxo-wave" aria-hidden>
                                {[24, 46, 34, 60, 40, 56, 28, 50, 36, 22].map((height, index) => (
                                    <i key={index} style={{ height, animationDelay: `${index * -0.13}s` }} />
                                ))}
                            </div>
                            <p>
                                {text.recording} · <span className="mxo-num">0:{String(Math.min(seconds, 59)).padStart(2, "0")}</span>
                            </p>
                            <button type="button" className="mxo-button is-ink" onClick={stop}>
                                <Square aria-hidden size={16} fill="currentColor" /> {text.stop}
                            </button>
                        </div>
                    ) : state === "done" && recording ? (
                        <div className="mxo-playback">
                            <p>{text.replay}</p>
                            <audio controls src={recording} />
                            <button type="button" className="mxo-link" onClick={record}>
                                <RotateCcw aria-hidden size={18} /> {text.again}
                            </button>
                        </div>
                    ) : (
                        <>
                            <button type="button" className="mxo-button is-gold is-raised is-wide" onClick={record} disabled={state === "asking"}>
                                <Mic aria-hidden size={20} /> {text.record}
                            </button>
                            <p className="mxo-muted">{text.recordNote}</p>
                        </>
                    )}
                    {state === "denied" ? (
                        <p className="mxo-notice" role="alert">
                            {text.denied}
                        </p>
                    ) : null}
                    {state === "done" || state === "denied" ? (
                        <div className="mxo-expected">
                            <h4>{text.points}</h4>
                            <ul lang="fr" className="mxo-points">
                                {content.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                    <p className="mxo-muted mxo-after">{text.next}</p>
                </>
            }
        />
    );
}

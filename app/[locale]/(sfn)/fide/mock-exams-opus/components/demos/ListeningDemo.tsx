"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Eye, Pause, Play, RotateCcw } from "lucide-react";
import { demoContent, type OpusCopy } from "../../copy";
import { DemoFrame, Verdict } from "./DemoFrame";

const content = demoContent.listening;

export function ListeningDemo({ copy }: { copy: OpusCopy["demo"] }) {
    const text = copy.listening;
    const audio = useRef<HTMLAudioElement>(null);
    const [track, setTrack] = useState(0);
    const [progress, setProgress] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [heard, setHeard] = useState(false);
    const [failed, setFailed] = useState(false);
    const [choice, setChoice] = useState<string | null>(null);
    const finished = track >= content.tracks.length;

    const play = (index: number) => {
        const player = audio.current;
        if (!player) return;
        if (player.dataset.track !== String(index)) {
            player.src = content.tracks[index];
            player.dataset.track = String(index);
            setProgress(0);
        }
        setTrack(index);
        player.play().catch((error: DOMException) => {
            // « AbortError » : une pause ou un nouveau clic, pas une panne.
            if (error.name !== "AbortError") {
                setFailed(true);
                setHeard(true);
            }
        });
    };

    const onEnded = () => {
        if (track >= 2) setHeard(true);
        if (track + 1 < content.tracks.length) play(track + 1);
        else {
            setTrack(content.tracks.length);
            setProgress(0);
        }
    };

    const onMainButton = () => {
        if (playing) audio.current?.pause();
        else if (finished) {
            if (audio.current) audio.current.dataset.track = "";
            play(0);
        } else play(track);
    };

    return (
        <DemoFrame
            title={text.title}
            part={text.part}
            left={
                <>
                    <div className="mxo-player">
                        <button type="button" onClick={onMainButton} aria-label={playing ? text.pause : finished ? text.replay : text.start}>
                            {playing ? <Pause aria-hidden size={24} fill="currentColor" /> : finished ? <RotateCcw aria-hidden size={24} /> : <Play aria-hidden size={24} fill="currentColor" />}
                        </button>
                        <div>
                            <b>{playing ? text.playing : finished ? text.replay : text.start}</b>
                            <ol>
                                {text.segments.map((segment, index) => (
                                    <li key={index} className={index === track ? "is-now" : ""}>
                                        <i>
                                            <span style={{ transform: `scaleX(${index < track ? 1 : index === track ? progress : 0})` }} />
                                        </i>
                                        {segment}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                    <audio
                        ref={audio}
                        preload="none"
                        onPlay={() => setPlaying(true)}
                        onPause={() => setPlaying(false)}
                        onEnded={onEnded}
                        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime / (event.currentTarget.duration || 1))}
                    />
                    {failed ? <p className="mxo-notice">{text.unavailable}</p> : null}
                    <details className="mxo-reveal" onToggle={(event) => event.currentTarget.open && setHeard(true)}>
                        <summary>
                            <Eye aria-hidden size={18} /> {copy.speaking.showText}
                        </summary>
                        {content.text.map((line) => (
                            <p key={line} lang="fr">
                                {line}
                            </p>
                        ))}
                    </details>
                    <Image src={content.image} alt="" width={700} height={606} sizes="(min-width: 992px) 340px, 70vw" className="mxo-scene is-cutout" />
                </>
            }
            right={
                <>
                    <h4>{text.choose}</h4>
                    <div className="mxo-options">
                        {content.options.map((option) => {
                            const right = option.id === content.answer;
                            const state = !choice ? "" : right ? "is-right" : choice === option.id ? "is-wrong" : "is-dim";
                            return (
                                <button key={option.id} type="button" className={state} disabled={!heard || !!choice} onClick={() => setChoice(option.id)}>
                                    <Image src={option.image} alt={text.options[option.label]} width={600} height={540} sizes="(min-width: 992px) 170px, 30vw" />
                                </button>
                            );
                        })}
                    </div>
                    {choice ? (
                        <>
                            <Verdict ok={choice === content.answer}>
                                <b>{choice === content.answer ? text.right : text.wrong}</b>
                                <p>
                                    {text.why}{" "}
                                    <span lang="fr">
                                        {content.key[0]}
                                        <strong>{content.key[1]}</strong>
                                        {content.key[2]}
                                    </span>
                                </p>
                            </Verdict>
                            <button type="button" className="mxo-link" onClick={() => setChoice(null)}>
                                <RotateCcw aria-hidden size={18} /> {copy.speaking.again}
                            </button>
                        </>
                    ) : null}
                </>
            }
        />
    );
}

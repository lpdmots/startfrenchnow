"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

const cloudFront = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";

type Props = { videoKey: string; poster?: string; label: string; subtitles?: { src: string; lang: string; label: string }[]; portrait?: boolean };

/** Une vidéo du prof ou d'un élève dans le cadre vedette : le bouton jaune est posé en bas de l'image. */
export function PresentationVideo({ videoKey, poster, label, subtitles = [], portrait = false }: Props) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);

    return (
        <div className={`hf-video${portrait ? " is-portrait" : ""}`}>
            <video ref={video} src={cloudFront + videoKey} poster={poster} preload="none" playsInline controls={started} crossOrigin={subtitles.length ? "anonymous" : undefined}>
                {subtitles.map((track, i) => (
                    <track key={track.src} kind="subtitles" src={cloudFront + track.src} srcLang={track.lang} label={track.label} default={i === 0} />
                ))}
            </video>
            {!started && (
                <button
                    type="button"
                    className="hf-video-play"
                    onClick={() => {
                        setStarted(true);
                        void video.current?.play();
                    }}
                >
                    <span>
                        <Play size={20} aria-hidden />
                        {label}
                    </span>
                </button>
            )}
        </div>
    );
}

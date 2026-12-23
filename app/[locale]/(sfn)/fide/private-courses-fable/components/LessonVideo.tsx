"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

const cloudFront = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";

/** L'extrait d'un cours filmé : l'image d'abord, la vidéo au clic. Les sous-titres français sont proposés. */
export function LessonVideo({ videoKey, poster, subtitles, label }: { videoKey: string; poster: string; subtitles?: string; label: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);

    return (
        <div className="pc-video">
            <video ref={video} src={cloudFront + videoKey} poster={poster} preload="none" playsInline controls={started} crossOrigin={subtitles ? "anonymous" : undefined}>
                {subtitles && <track kind="subtitles" src={cloudFront + subtitles} srcLang="fr" label="Français" />}
            </video>
            {!started && (
                <button
                    type="button"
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

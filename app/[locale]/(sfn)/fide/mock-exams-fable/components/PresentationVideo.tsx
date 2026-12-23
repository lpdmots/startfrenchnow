"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

const cloudFront = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";

/** La vidéo de présentation dans le cadre des vidéos du prof de l'examen : bouton jaune posé en bas de l'image. */
export function PresentationVideo({ videoKey, poster, label }: { videoKey: string; poster: string; label: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);

    return (
        <div className="eb-video">
            <video ref={video} src={cloudFront + videoKey} poster={poster} preload="none" playsInline controls={started} />
            {!started && (
                <button
                    type="button"
                    className="eb-video-play"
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

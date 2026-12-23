"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

export function PresentationVideo({ src, poster, playLabel, label }: { src: string; poster: string; playLabel: string; label: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);
    const start = () => {
        setStarted(true);
        video.current?.play().catch(() => setStarted(false));
    };
    return (
        <div className="mxo-video">
            <video ref={video} src={src} poster={poster} preload="none" playsInline controls={started} aria-label={label} />
            {started ? null : (
                <button type="button" onClick={start}>
                    <span>
                        <Play aria-hidden size={20} fill="currentColor" /> {playLabel}
                    </span>
                </button>
            )}
        </div>
    );
}

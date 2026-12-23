"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

export function LessonVideo({ src, captions, poster, label, play }: { src: string; captions?: string; poster?: string; label: string; play: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);
    const start = () => {
        setStarted(true);
        video.current?.play().catch(() => setStarted(false));
    };
    return (
        <div className="cpo-video">
            <video ref={video} src={src} poster={poster} preload="none" playsInline controls={started} aria-label={label} crossOrigin={captions ? "anonymous" : undefined}>
                {captions ? <track kind="subtitles" src={captions} srcLang="fr" label="Français" /> : null}
            </video>
            {started ? null : (
                <button type="button" onClick={start}>
                    <span>
                        <Play aria-hidden size={20} fill="currentColor" /> {play}
                    </span>
                </button>
            )}
        </div>
    );
}

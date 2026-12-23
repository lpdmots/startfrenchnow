"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

export function Video({ src, poster, play, label, captions, className = "" }: { src: string; poster: string; play: string; label: string; captions?: string; className?: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);
    const start = () => {
        setStarted(true);
        video.current?.play().catch(() => setStarted(false));
    };
    return (
        <div className={`ho-video ${className}`}>
            <video ref={video} src={src} poster={poster} preload="none" playsInline controls={started} aria-label={label} crossOrigin={captions ? "anonymous" : undefined}>
                {captions ? <track kind="subtitles" src={captions} srcLang="en" label="English" /> : null}
            </video>
            {started ? null : (
                <button type="button" onClick={start}>
                    <span>
                        <Play aria-hidden size={18} fill="currentColor" /> {play}
                    </span>
                </button>
            )}
        </div>
    );
}

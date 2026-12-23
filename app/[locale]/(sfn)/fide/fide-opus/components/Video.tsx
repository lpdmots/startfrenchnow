"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

export function Video({ id, title, play }: { id: string; title: string; play: string }) {
    const [playing, setPlaying] = useState(false);
    return (
        <div className="fo-video">
            {playing ? (
                <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
            ) : (
                <button type="button" onClick={() => setPlaying(true)}>
                    <Image src={`/images/youtube/${id}.webp`} alt="" fill unoptimized />
                    <span>
                        <Play aria-hidden size={18} fill="currentColor" /> {play}
                        <span className="sr-only"> : {title}</span>
                    </span>
                </button>
            )}
        </div>
    );
}

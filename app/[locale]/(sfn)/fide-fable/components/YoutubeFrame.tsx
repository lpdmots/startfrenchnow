"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

/** Une vidéo YouTube du prof dans le cadre des vidéos : l'image d'abord, le lecteur seulement au clic. */
export function YoutubeFrame({ id, title, label }: { id: string; title: string; label: string }) {
    const [playing, setPlaying] = useState(false);

    return (
        <div className="fg-video">
            {playing ? (
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                />
            ) : (
                <button type="button" className="fg-video-play" onClick={() => setPlaying(true)} aria-label={`${label} : ${title}`}>
                    <Image src={`/images/youtube/${id}.webp`} alt="" fill unoptimized sizes="(min-width: 1000px) 560px, 92vw" />
                    <span>
                        <Play size={19} aria-hidden />
                        {label}
                    </span>
                </button>
            )}
        </div>
    );
}

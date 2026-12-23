"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { put, type Copy } from "../copy";
import { Circled } from "./Pen";

export type Review = {
    id: string;
    name: string;
    avatar: ReactNode;
    title: string;
    comment: ReactNode;
    full?: ReactNode;
    lessons?: number;
    score?: number;
    from?: string;
    to?: string;
    date?: string;
    certificate?: string | null;
    video?: { src: string; poster?: string; captions?: string };
};

const RANGES = [
    [2, 4],
    [5, 8],
    [9, 15],
    [16, 30],
];

/** Chaque portrait est rangé au-dessus de son nombre de leçons : la hauteur des colonnes montre le plus fréquent. */
export function Results({ reviews, first, copy }: { reviews: Review[]; first: string; copy: Copy["results"] }) {
    const panel = useRef<HTMLElement>(null);
    const [picked, setPicked] = useState(first);
    const [whole, setWhole] = useState(false);
    const review = reviews.find(({ id }) => id === picked) ?? reviews[0];

    const pick = (id: string) => {
        setPicked(id);
        setWhole(false);
        // Sur téléphone, l'avis est sous les portraits.
        const box = panel.current?.getBoundingClientRect();
        if (box && box.top > window.innerHeight - 160) {
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            panel.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        }
    };
    const portrait = ({ id, name, avatar }: Review) => (
        <button key={id} type="button" aria-pressed={id === review.id} aria-label={name} title={name} onClick={() => pick(id)}>
            {avatar}
        </button>
    );
    const others = reviews.filter(({ lessons }) => !lessons);

    return (
        <div className="cpo-results">
            <div className="cpo-crowd">
                <div className="cpo-bars">
                    {RANGES.map(([a, b]) => (
                        <div key={a}>
                            <div>{reviews.filter(({ lessons = 0 }) => lessons >= a && lessons <= b).map(portrait)}</div>
                            <p>
                                <b>{put(copy.range, { a, b })}</b> {copy.axis}
                            </p>
                        </div>
                    ))}
                </div>
                {others.length ? (
                    <div className="cpo-others">
                        <p>{copy.others}</p>
                        <div>{others.map(portrait)}</div>
                    </div>
                ) : null}
            </div>
            <article ref={panel} className="cpo-review" aria-live="polite">
                <header>
                    <div>
                        <b>{review.name}</b>
                        {review.date ? <span>{review.date}</span> : null}
                    </div>
                    {typeof review.score === "number" ? <Circled label={copy.score}>{review.score}&nbsp;%</Circled> : null}
                </header>
                <p className="cpo-review-facts">
                    {review.to ? (
                        <span>
                            {review.from ? (
                                <>
                                    {review.from} <ArrowRight aria-hidden size={18} strokeWidth={3} />{" "}
                                </>
                            ) : null}
                            {review.to}
                        </span>
                    ) : null}
                    {review.lessons ? <span>{put(copy.count, { n: review.lessons })}</span> : null}
                </p>
                <h3>{review.title}</h3>
                {review.video ? (
                    <video key={review.id} src={review.video.src} poster={review.video.poster} controls playsInline preload="none" aria-label={`${copy.watch} · ${review.name}`} crossOrigin={review.video.captions ? "anonymous" : undefined}>
                        {review.video.captions ? <track kind="subtitles" src={review.video.captions} srcLang="en" label="English" /> : null}
                    </video>
                ) : null}
                <div className="cpo-review-text">{whole && review.full ? review.full : review.comment}</div>
                <div className="cpo-review-links">
                    {review.full && !whole ? (
                        <button type="button" className="cpo-link" onClick={() => setWhole(true)}>
                            {copy.full}
                        </button>
                    ) : null}
                    {review.certificate ? (
                        <a className="cpo-link" href={review.certificate} target="_blank" rel="noreferrer">
                            {copy.certificate}
                            <ArrowUpRight aria-hidden size={18} />
                        </a>
                    ) : null}
                </div>
            </article>
        </div>
    );
}

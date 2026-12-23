"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { Circled } from "./ui";

type Review = {
    id: string;
    name: string;
    avatar: ReactNode;
    title: string;
    comment: ReactNode;
    full: ReactNode;
    score?: number;
    from?: string;
    to?: string;
    date?: string;
    video?: { src: string; poster?: string; captions?: string };
};
type Labels = Record<"read" | "watch" | "previous" | "next" | "close" | "score", string>;

const TONES = ["yellow", "blue", "mint", "purple", "pink"];

export function ReviewRail({ reviews, labels, heading }: { reviews: Review[]; labels: Labels; heading: ReactNode }) {
    const rail = useRef<HTMLUListElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState<Review | null>(null);

    const slide = (direction: 1 | -1) => {
        const list = rail.current;
        if (!list) return;
        const card = list.firstElementChild?.getBoundingClientRect().width ?? 360;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        list.scrollBy({ left: direction * (card + 18) * (window.innerWidth > 900 ? 2 : 1), behavior: reduced ? "auto" : "smooth" });
    };
    const show = (review: Review) => {
        setOpen(review);
        dialog.current?.showModal();
    };

    return (
        <>
            <div className="mxo-wrap mxo-reviews-head">
                {heading}
                <div className="mxo-arrows">
                    <button type="button" onClick={() => slide(-1)} aria-label={labels.previous}>
                        <ArrowLeft aria-hidden size={22} />
                    </button>
                    <button type="button" onClick={() => slide(1)} aria-label={labels.next}>
                        <ArrowRight aria-hidden size={22} />
                    </button>
                </div>
            </div>
            <ul className="mxo-rail" ref={rail}>
                {reviews.map((review, index) => (
                    <li key={review.id} className={`is-${TONES[index % TONES.length]}`}>
                        <div className="mxo-review-top">
                            <p>
                                {review.from ? (
                                    <>
                                        {review.from} <ArrowRight aria-hidden size={18} />{" "}
                                    </>
                                ) : null}
                                {review.to}
                            </p>
                            {typeof review.score === "number" ? (
                                <Circled className="is-score" label={labels.score}>
                                    {review.score}&nbsp;%
                                </Circled>
                            ) : null}
                        </div>
                        <h3>{review.title}</h3>
                        <div className="mxo-review-text">{review.comment}</div>
                        <button type="button" className="mxo-link" onClick={() => show(review)}>
                            {review.video ? <Play aria-hidden size={16} fill="currentColor" /> : null}
                            {review.video ? labels.watch : labels.read}
                            <span className="sr-only"> · {review.name}</span>
                        </button>
                        <footer>
                            {review.avatar}
                            <p>
                                <b>{review.name}</b>
                                {review.date}
                            </p>
                        </footer>
                    </li>
                ))}
            </ul>
            <dialog
                ref={dialog}
                className="mxo-dialog"
                aria-labelledby="mxo-review-title"
                onClose={() => setOpen(null)}
                onClick={(event) => event.target === dialog.current && dialog.current.close()}
            >
                {open ? (
                    <div>
                        <button type="button" className="mxo-dialog-close" onClick={() => dialog.current?.close()} aria-label={labels.close}>
                            <X aria-hidden size={22} />
                        </button>
                        <h3 id="mxo-review-title">{open.title}</h3>
                        {open.video ? (
                            <video src={open.video.src} poster={open.video.poster} controls playsInline preload="none" crossOrigin={open.video.captions ? "anonymous" : undefined}>
                                {open.video.captions ? <track kind="subtitles" src={open.video.captions} srcLang="en" label="English" /> : null}
                            </video>
                        ) : null}
                        <div className="mxo-dialog-text">{open.full}</div>
                        <footer>
                            {open.avatar}
                            <p>
                                <b>{open.name}</b>
                                {open.date}
                            </p>
                        </footer>
                    </div>
                ) : null}
            </dialog>
        </>
    );
}

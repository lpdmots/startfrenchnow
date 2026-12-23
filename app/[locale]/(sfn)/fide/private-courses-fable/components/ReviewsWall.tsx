"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronDown, FileCheck2, Play, X } from "lucide-react";
import { getFideReviewCertificateUrl, sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews, type SharedFideReview } from "../../components/ReviewsFide";

const cloudFront = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
const FIRST = 6;
const STEP = 6;

type Labels = { more: string; less: string; result: string; resultOf: string; close: string; play: string; level: string; score: string; lessons: string; full: string; progress: string };

function Message({ review, labels, onResult }: { review: SharedFideReview; labels: Labels; onResult: (review: SharedFideReview) => void }) {
    const [open, setOpen] = useState(false);
    const [playing, setPlaying] = useState(false);
    const video = useRef<HTMLVideoElement>(null);
    const fromTo = review.progressFrom && review.progressTo && review.progressFrom !== review.progressTo;

    return (
        <li className="pc-msg">
            <figure>
                <blockquote>
                    {review.isVideo && review.videoUrl && (
                        <div className="pc-msg-video">
                            <video ref={video} src={cloudFront + review.videoUrl} poster={review.videoThumbnail} preload="none" playsInline controls={playing} crossOrigin={review.subtitleENUrl || review.subtitleFRUrl ? "anonymous" : undefined}>
                                {review.subtitleFRUrl && <track kind="subtitles" src={cloudFront + review.subtitleFRUrl} srcLang="fr" label="Français" />}
                                {review.subtitleENUrl && <track kind="subtitles" src={cloudFront + review.subtitleENUrl} srcLang="en" label="English" />}
                            </video>
                            {!playing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPlaying(true);
                                        void video.current?.play();
                                    }}
                                >
                                    <span>
                                        <Play size={18} aria-hidden />
                                        {labels.play}
                                    </span>
                                </button>
                            )}
                        </div>
                    )}
                    <p className="pc-msg-title">{review.title}</p>
                    <div className="pc-msg-text">{open && review.modalComment ? review.modalComment : review.comment}</div>
                    {(review.modalComment || review.certificat) && (
                        <div className="pc-msg-actions">
                            {review.modalComment && (
                                <button type="button" className="pc-link" aria-expanded={open} onClick={() => setOpen(!open)}>
                                    {open ? labels.less : labels.full}
                                    <ChevronDown size={16} aria-hidden />
                                </button>
                            )}
                            {review.certificat && (
                                <button type="button" className="pc-link" onClick={() => onResult(review)}>
                                    <FileCheck2 size={16} aria-hidden />
                                    {labels.result}
                                </button>
                            )}
                        </div>
                    )}
                </blockquote>
                <figcaption>
                    <span className="pc-msg-avatar">{review.userImage}</span>
                    <span className="pc-msg-who">
                        <b>{review.userName}</b>
                        <small>
                            {[
                                typeof review.score === "number" ? `${labels.score} ${review.score} %` : null,
                                fromTo ? labels.progress.replace("{progressFrom}", review.progressFrom!).replace("{progressTo}", review.progressTo!) : null,
                                typeof review.lessons === "number" ? `${review.lessons} ${labels.lessons.toLowerCase()}` : null,
                            ]
                                .filter(Boolean)
                                .join(" · ")}
                        </small>
                    </span>
                    {review.progressTo && (
                        <span className="pc-msg-level" title={labels.level}>
                            <span className="pc-sr">{labels.level} : </span>
                            {review.progressTo}
                        </span>
                    )}
                </figcaption>
            </figure>
        </li>
    );
}

/** Les avis en messages reçus : une bulle par élève, son niveau obtenu sur une tuile, et son résultat à ouvrir. */
export function ReviewsWall({ labels }: { labels: Labels }) {
    const reviews = useMemo(() => sortFideReviews(sharedFideReviews), []);
    const [shown, setShown] = useState(FIRST);
    const [result, setResult] = useState<SharedFideReview | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const resultUrl = getFideReviewCertificateUrl(result?.certificat, cloudFront);

    const openResult = (review: SharedFideReview) => {
        setResult(review);
        dialog.current?.showModal();
    };

    return (
        <>
            <ul className="pc-wall">
                {reviews.slice(0, shown).map((review) => (
                    <Message key={`${review.userName}-${review.date ?? ""}`} review={review} labels={labels} onResult={openResult} />
                ))}
            </ul>
            <div className="pc-wall-more">
                {shown < reviews.length ? (
                    <button type="button" className="pc-btn is-line" onClick={() => setShown(shown + STEP)}>
                        {labels.more}
                        <ChevronDown size={20} aria-hidden />
                    </button>
                ) : (
                    <button type="button" className="pc-btn is-line" onClick={() => setShown(FIRST)}>
                        {labels.less}
                    </button>
                )}
            </div>
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
            <dialog ref={dialog} className="pc-result" onClick={(event) => event.target === dialog.current && dialog.current?.close()} onClose={() => setResult(null)}>
                {result && resultUrl && (
                    <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={resultUrl} alt={`${labels.resultOf} ${result.userName}`} />
                        <button type="button" onClick={() => dialog.current?.close()} aria-label={labels.close}>
                            <X size={20} aria-hidden />
                        </button>
                    </>
                )}
            </dialog>
        </>
    );
}

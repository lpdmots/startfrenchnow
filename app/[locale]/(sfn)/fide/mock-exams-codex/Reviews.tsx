"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { ReviewAvatar } from "@/app/components/common/ReviewAvatar.mjs";
import { sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews } from "../components/ReviewsFide";
import { VideoFide } from "../components/VideoFide";

const reviews = sortFideReviews(sharedFideReviews);

export function Reviews({ fr }: { fr: boolean }) {
    const [index, setIndex] = useState(0);
    const review = reviews[index];
    const move = (step: number) => setIndex((i) => (i + step + reviews.length) % reviews.length);
    return (
        <div className="mx-quote">
            <div className="mx-controls">
                <Quote fill="currentColor" size={40} />
                <button onClick={() => move(-1)} aria-label={fr ? "Avis précédent" : "Previous review"}>
                    <ArrowLeft />
                </button>
                <span>
                    {index + 1} / {reviews.length}
                </span>
                <button onClick={() => move(1)} aria-label={fr ? "Avis suivant" : "Next review"}>
                    <ArrowRight />
                </button>
            </div>
            <article key={index} aria-live="polite">
                <h3>{review.title}</h3>
                {review.videoUrl ? (
                    <VideoFide videoKey={review.videoUrl} poster={review.videoThumbnail} subtitleENUrl={review.subtitleENUrl} isAnimated={false} />
                ) : (
                    review.comment
                )}
                {review.modalComment && (
                    <details>
                        <summary>{fr ? "Témoignage complet" : "Full review"}</summary>
                        {review.modalComment}
                    </details>
                )}
                <div className="mx-person">
                    <ReviewAvatar size="compact">{review.userImage}</ReviewAvatar>
                    <b>{review.userName}</b>
                    {review.progressTo && (
                        <span>
                            {review.progressFrom && review.progressFrom + " → "}
                            {review.progressTo}
                        </span>
                    )}
                    {typeof review.score === "number" && <span>{review.score} %</span>}
                </div>
            </article>
        </div>
    );
}

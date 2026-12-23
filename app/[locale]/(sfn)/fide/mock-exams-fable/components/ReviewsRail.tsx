"use client";

import { useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews } from "../../components/ReviewsFide";
import { PenCircle } from "./PenCircle";

type Labels = { prev: string; next: string; atTest: string; lessons: string };

/** Les avis en fiches de résultat : le niveau obtenu entouré au stylo, comme sur la feuille de résultats de l'examen. */
export function ReviewsRail({ labels }: { labels: Labels }) {
    const rail = useRef<HTMLUListElement>(null);
    const reviews = useMemo(() => sortFideReviews(sharedFideReviews).slice(0, 14), []);
    const move = (direction: 1 | -1) => {
        const list = rail.current;
        if (!list) return;
        const card = list.querySelector("li");
        list.scrollBy({ left: direction * ((card?.getBoundingClientRect().width ?? 340) + 22), behavior: "smooth" });
    };

    return (
        <div className="eb-reviews" data-eb-reveal>
            <ul className="eb-rail" ref={rail} tabIndex={0}>
                {reviews.map((review) => (
                    <li key={review.userName}>
                        <figure className="eb-review">
                            <div className="eb-review-result">
                                {review.progressTo && (
                                    <span className="eb-grade">
                                        <PenCircle />
                                        {review.progressTo}
                                    </span>
                                )}
                                <p>
                                    {typeof review.score === "number" && (
                                        <>
                                            <b>{review.score}&nbsp;%</b> {labels.atTest}
                                        </>
                                    )}
                                    <small>
                                        {review.progressFrom && review.progressFrom !== review.progressTo ? `${review.progressFrom} → ${review.progressTo}` : null}
                                        {review.progressFrom && review.progressFrom !== review.progressTo && typeof review.lessons === "number" ? " · " : null}
                                        {typeof review.lessons === "number" ? `${review.lessons} ${labels.lessons}` : null}
                                    </small>
                                </p>
                            </div>
                            <blockquote>
                                <p className="eb-review-title">{review.title}</p>
                                <div className="eb-review-text">{review.comment}</div>
                            </blockquote>
                            <figcaption>
                                <span className="eb-review-avatar">{review.userImage}</span>
                                {review.userName}
                            </figcaption>
                        </figure>
                    </li>
                ))}
            </ul>
            <div className="eb-rail-arrows">
                <button type="button" onClick={() => move(-1)} aria-label={labels.prev}>
                    <ArrowLeft size={20} aria-hidden />
                </button>
                <button type="button" onClick={() => move(1)} aria-label={labels.next}>
                    <ArrowRight size={20} aria-hidden />
                </button>
            </div>
        </div>
    );
}

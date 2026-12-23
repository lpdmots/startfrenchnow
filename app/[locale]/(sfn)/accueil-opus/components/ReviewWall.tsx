"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Circled } from "./ui";

export type WallReview = { id: string; name: string; avatar: ReactNode; title: string; text: ReactNode; score?: number; level?: string; date?: string; certificate?: string };

/** Un mur de visages : on en touche un, son avis s'affiche sur la feuille. */
export function ReviewWall({ reviews, labels }: { reviews: WallReview[]; labels: { list: string; score: string; certificate: string; level: string } }) {
    const [id, setId] = useState(reviews[0].id);
    const sheet = useRef<HTMLElement>(null);
    const review = reviews.find((r) => r.id === id)!;
    const choose = (next: string) => {
        setId(next);
        sheet.current?.querySelector(".ho-review-text")?.scrollTo({ top: 0 });
    };
    return (
        <div className="ho-wall">
            <article ref={sheet} className="ho-sheet ho-review" aria-live="polite">
                <header>
                    {review.level ? (
                        <Circled className="is-mint is-big" label={labels.level}>
                            {review.level}
                        </Circled>
                    ) : null}
                    {typeof review.score === "number" ? (
                        <p>
                            <b>{review.score}&nbsp;%</b>
                            {labels.score}
                        </p>
                    ) : null}
                </header>
                <h3>{review.title}</h3>
                <div className="ho-review-text" tabIndex={0}>
                    {review.text}
                </div>
                <footer>
                    <p>
                        <b>{review.name}</b>
                        {review.date}
                    </p>
                    {review.certificate ? (
                        <a href={review.certificate} target="_blank" rel="noopener noreferrer" className="ho-link">
                            {labels.certificate} <ArrowUpRight aria-hidden size={18} />
                        </a>
                    ) : null}
                </footer>
            </article>
            <ul aria-label={labels.list}>
                {reviews.map((r) => (
                    <li key={r.id}>
                        <button type="button" aria-pressed={r.id === id} onClick={() => choose(r.id)}>
                            {r.avatar}
                            <span>{r.name.split(" ")[0]}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

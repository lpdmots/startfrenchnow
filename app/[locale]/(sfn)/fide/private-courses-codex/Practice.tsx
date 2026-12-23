"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Mic, Play, X } from "lucide-react";
import { getFideReviewCertificateUrl } from "@/app/lib/fideReviews.mjs";
import type { SharedFideReview } from "../components/ReviewsFide";
import s from "./courses.module.css";

const media = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME || "";

function Modal({ fr, title, children, trigger, className }: { fr: boolean; title: string; children: ReactNode; trigger: ReactNode; className: string }) {
    const ref = useRef<HTMLDialogElement>(null);
    const [active, setActive] = useState(false);
    return (
        <>
            <button
                type="button"
                className={className}
                aria-haspopup="dialog"
                onClick={() => {
                    setActive(true);
                    ref.current?.showModal();
                }}
            >
                {trigger}
            </button>
            <dialog
                ref={ref}
                aria-label={title}
                className={s.dialog}
                onClose={() => setActive(false)}
                onClick={(e) => {
                    if (e.target === e.currentTarget) ref.current?.close();
                }}
            >
                <div>
                    <header>
                        <h3>{title}</h3>
                        <button type="button" aria-label={fr ? "Fermer" : "Close"} onClick={() => ref.current?.close()}>
                            <X size={20} />
                        </button>
                    </header>
                    {active && children}
                </div>
            </dialog>
        </>
    );
}

export function LessonClip({ fr, src, poster }: { fr: boolean; src: string; poster: string }) {
    return (
        <Modal
            fr={fr}
            title={fr ? "Oral A2 · En cours avec Jessica" : "A2 speaking · A lesson with Jessica"}
            className={s.clip}
            trigger={
                <>
                    <span>
                        <Play size={16} fill="currentColor" />
                    </span>
                    {fr ? "Voir un extrait de cours" : "Watch a lesson clip"}
                </>
            }
        >
            <video autoPlay controls playsInline crossOrigin="anonymous" src={media + src} poster={poster}>
                <track kind="subtitles" src={media + "fide/apercu-d-une-classe.vtt"} srcLang="fr" label="Français" default />
            </video>
        </Modal>
    );
}

const exercises = {
    A1: ["Où sont ces deux personnes ? Que fait la femme ?", "Elles sont à la gare. La femme achète un billet de train."],
    A2: [
        "Vous allez à Lausanne. Demandez un billet et l’heure du prochain train.",
        "Bonjour, je voudrais un aller simple pour Lausanne, s’il vous plaît. À quelle heure part le prochain train ?",
    ],
    B1: [
        "Pour aller au travail, préférez-vous le train ou la voiture ? Expliquez votre choix.",
        "Je préfère le train parce que je peux lire pendant le trajet. Même quand il y a du retard, je trouve ça moins stressant que de chercher une place en ville.",
    ],
};

export function Scenario({ fr }: { fr: boolean }) {
    const [level, setLevel] = useState<keyof typeof exercises>("A2");
    const [question, answer] = exercises[level];
    return (
        <article className={s.task}>
            <header>
                <span>
                    <Mic size={19} />
                    {fr ? "À vous de parler" : "Your turn to speak"}
                </span>
                <div role="group" aria-label={fr ? "Niveau" : "Level"}>
                    {(["A1", "A2", "B1"] as const).map((item) => (
                        <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>
                            {item}
                        </button>
                    ))}
                </div>
            </header>
            <Image
                src="/images/fide/private-courses-codex/gare.webp"
                alt={fr ? "Une voyageuse achète un billet au guichet de la gare." : "A traveller buys a ticket at the station."}
                width={1300}
                height={650}
                unoptimized
            />
            <div aria-live="polite">
                <h3 lang="fr">{question}</h3>
                <details key={level}>
                    <summary>
                        {fr ? "Exemple de réponse" : "Sample answer"} <ChevronDown size={18} />
                    </summary>
                    <p lang="fr">« {answer} »</p>
                </details>
            </div>
        </article>
    );
}

export function ReviewGallery({ fr, reviews }: { fr: boolean; reviews: SharedFideReview[] }) {
    const [index, setIndex] = useState(0);
    const review = reviews[index];
    const certificate = getFideReviewCertificateUrl(review.certificat, media);
    const change = (offset: number) => setIndex((index + reviews.length + offset) % reviews.length);
    return (
        <div className={s.gallery}>
            <nav aria-label={fr ? "Avis" : "Reviews"}>
                <button type="button" onClick={() => change(-1)} aria-label={fr ? "Avis précédent" : "Previous review"}>
                    <ArrowLeft size={20} />
                </button>
                {index + 1} / {reviews.length}
                <button type="button" onClick={() => change(1)} aria-label={fr ? "Avis suivant" : "Next review"}>
                    <ArrowRight size={20} />
                </button>
            </nav>
            <div className={s.quote} aria-live="polite" key={review.userName}>
                <div>
                    <div className={s.person}>
                        {review.userImage}
                        <div>
                            <h3>{review.userName}</h3>
                            <p>{[review.progressTo && "FIDE " + review.progressTo, review.score && review.score + " %"].filter(Boolean).join(" · ")}</p>
                        </div>
                    </div>
                    {certificate && (
                        <a href={certificate} target="_blank" rel="noreferrer" className={s.under}>
                            {fr ? "Voir le résultat" : "View result"}
                            <ArrowUpRight size={16} />
                        </a>
                    )}
                </div>
                <div>
                    <h3>« {review.title} »</h3>
                    <div className={s.excerpt}>{review.comment}</div>
                    {(review.modalComment || review.videoUrl) && (
                        <Modal
                            fr={fr}
                            className={s.under}
                            title={review.userName}
                            trigger={
                                <>
                                    {review.videoUrl ? (fr ? "Voir la vidéo" : "Watch video") : fr ? "Lire la suite" : "Read more"}
                                    <ArrowRight size={17} />
                                </>
                            }
                        >
                            {review.videoUrl && (
                                <video controls playsInline crossOrigin="anonymous" src={media + review.videoUrl} poster={review.videoThumbnail}>
                                    {review.subtitleENUrl && <track kind="subtitles" src={media + review.subtitleENUrl} srcLang="en" label="English" />}
                                </video>
                            )}
                            <div className={s.fullReview}>{review.modalComment}</div>
                        </Modal>
                    )}
                </div>
            </div>
        </div>
    );
}

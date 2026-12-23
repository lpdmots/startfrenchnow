"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Columns2, Minus, Play, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Language = { fr: boolean };

export function Video({ fr, rita = false }: Language & { rita?: boolean }) {
    const modal = useRef<HTMLDialogElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const label = rita ? (fr ? "Voir le témoignage de Rita" : "Watch Rita’s story") : fr ? "Voir la vidéo" : "Watch video";
    const cdn = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME;
    const source = rita ? "fide/reviews/Rita.mp4" : "fide/videopresentation-soustitres-encode.mp4";
    return (
        <>
            <button
                type="button"
                className={rita ? "hc-rita" : "hc-btn hc-outline"}
                aria-label={label}
                onClick={() => {
                    modal.current?.showModal();
                    video.current?.play().catch(() => {
                        /* The native play control stays available if autoplay is blocked. */
                    });
                }}
            >
                {rita && <Image src="/images/rita-thumbnail.webp" width={240} height={427} alt="" />}
                <span>
                    <Play size={rita ? 26 : 17} fill="currentColor" />
                </span>
                {!rita && label}
            </button>
            <dialog
                ref={modal}
                className="hc-dialog hc-video"
                aria-label={label}
                onClose={() => video.current?.pause()}
                onClick={(event) => {
                    if (event.target === event.currentTarget) modal.current?.close();
                }}
            >
                <button type="button" className="hc-close" aria-label={fr ? "Fermer" : "Close"} onClick={() => modal.current?.close()}>
                    <X />
                </button>
                <video
                    ref={video}
                    className={rita ? "hc-portrait" : undefined}
                    poster={rita ? "/images/rita-thumbnail.webp" : "/images/fide-presentation-thumbnail.webp"}
                    controls
                    playsInline
                    preload="none"
                    crossOrigin={rita ? "anonymous" : undefined}
                    src={cdn + source}
                >
                    {rita && <track kind="subtitles" src={cdn + "fide/reviews/Rita.vtt"} srcLang="en" label="English" />}
                </video>
            </dialog>
        </>
    );
}

export function Compare({ fr }: Language) {
    const modal = useRef<HTMLDialogElement>(null);
    const title = fr ? "Comparer les packs" : "Compare packs";
    const features = [
        [fr ? "Vidéos et résumés de cours" : "Video lessons and summaries", true],
        [fr ? "Exercices et cartes de vocabulaire" : "Exercises and flashcards", true],
        [fr ? "Un exemple par épreuve et par niveau" : "One example per task and level", true],
        [fr ? "Scénarios oraux détaillés en vidéo" : "In-depth speaking scenario videos", false],
        [fr ? "Compilateur d’examens blancs" : "Mock exam builder", false],
        [fr ? "Bilan et corrections des examens" : "Exam reports and corrections", false],
    ] as const;
    const yes = <Check role="img" aria-label={fr ? "Inclus" : "Included"} />;
    return (
        <>
            <button type="button" className="hc-compare" onClick={() => modal.current?.showModal()}>
                <Columns2 size={18} />
                {title}
            </button>
            <dialog
                ref={modal}
                className="hc-dialog"
                aria-label={title}
                onClick={(event) => {
                    if (event.target === event.currentTarget) modal.current?.close();
                }}
            >
                <div className="hc-table">
                    <button className="hc-close" type="button" aria-label={fr ? "Fermer" : "Close"} onClick={() => modal.current?.close()}>
                        <X />
                    </button>
                    <h3>{title}</h3>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">{fr ? "Inclus" : "Features"}</th>
                                <th scope="col">
                                    {fr ? "Classique" : "Classic"}
                                    <br />
                                    99 CHF
                                </th>
                                <th scope="col">
                                    Premium
                                    <br />
                                    199 CHF
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {features.map(([label, classic]) => (
                                <tr key={label}>
                                    <th scope="row">{label}</th>
                                    <td>{classic ? yes : <Minus role="img" aria-label={fr ? "Non inclus" : "Not included"} />}</td>
                                    <td>{yes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p>
                        {fr
                            ? "Avec le Premium, choisissez un examen complet, oral ou écrit. Le compilateur donne la priorité aux sujets que vous n’avez pas encore vus."
                            : "Premium lets you build a full, oral or written mock exam. The builder prioritises tasks you haven’t seen before."}
                    </p>
                    <Link prefetch={false} href="/fide/pack-fide-codex#compilateur" className="hc-link" onClick={() => modal.current?.close()}>
                        {fr ? "Explorer le compilateur" : "Explore the exam builder"}
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </dialog>
        </>
    );
}

export function Lesson({ fr }: Language) {
    const [oral, setOral] = useState(false);
    const [choice, setChoice] = useState("");
    const [show, setShow] = useState(false);
    const answers = ["quai", "billet", "retard"];
    return (
        <div className="hc-lesson">
            <div>
                <div className="hc-label">{fr ? "Exemple de leçon" : "Sample lesson"} · A2</div>
                <h3>{fr ? "À la gare" : "At the station"}</h3>
                <Image src="/images/fide/lessons/les-transports-le-train.webp" alt="" width={280} height={240} />
            </div>
            <div>
                <div role="group" aria-label={fr ? "Choix de l’activité" : "Choose an activity"}>
                    <button type="button" aria-pressed={!oral} onClick={() => setOral(false)}>
                        {fr ? "Classique · Vocabulaire" : "Classic · Vocabulary"}
                    </button>
                    <button type="button" aria-pressed={oral} onClick={() => setOral(true)}>
                        {fr ? "Premium · Oral" : "Premium · Speaking"}
                    </button>
                </div>
                {oral ? (
                    <>
                        <p>
                            {fr
                                ? "Vous avez raté le train pour Berne. Expliquez le problème au guichet et demandez si votre billet est encore valable."
                                : "You missed the train to Bern. Explain what happened at the ticket counter and ask if your ticket is still valid."}
                        </p>
                        <button className="hc-link" type="button" aria-expanded={show} onClick={() => setShow(!show)}>
                            {show ? (fr ? "Masquer la réponse" : "Hide answer") : fr ? "Voir une réponse possible" : "Show a sample answer"}{" "}
                            <ArrowRight size={17} />
                        </button>
                        {show && (
                            <p className="hc-answer" lang="fr">
                                « Bonjour, j’ai raté mon train pour Berne. Est-ce que je peux prendre le suivant avec ce billet ? »
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <p>{fr ? "Complétez la phrase au guichet." : "Complete the sentence at the ticket counter."}</p>
                        <strong lang="fr">« Je voudrais un {choice || "_____"} pour Berne, s’il vous plaît. »</strong>
                        <div className="hc-options" lang="fr">
                            {answers.map((word) => (
                                <button type="button" key={word} aria-pressed={choice === word} onClick={() => setChoice(word)}>
                                    {word}
                                </button>
                            ))}
                        </div>
                        <div role="status">
                            {choice &&
                                (choice === "billet"
                                    ? fr
                                        ? "Bravo ! Un billet vous permet de prendre le train."
                                        : "Correct! A billet is a ticket."
                                    : choice === "quai"
                                      ? fr
                                          ? "Le quai, c’est là où on attend le train. Réessayez."
                                          : "Quai means platform. Try again."
                                      : fr
                                        ? "Un train peut avoir du retard. Réessayez."
                                        : "Retard means delay. Try again.")}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

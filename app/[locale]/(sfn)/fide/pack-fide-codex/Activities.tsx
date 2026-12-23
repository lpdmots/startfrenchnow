"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUp, ArrowRight, BookOpen, Check, CircleCheck, CircleX, Headphones, Mic, NotebookPen, Play, RotateCcw, Target, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Language = { fr: boolean };

export function Presentation({ fr }: Language) {
    const modal = useRef<HTMLDialogElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const label = fr ? "Découvrir le pack en vidéo" : "Watch the pack overview";
    return (
        <>
            <button
                className="pc-watch"
                onClick={() => {
                    modal.current?.showModal();
                    void video.current?.play().catch(() => {});
                }}
            >
                <span>
                    <Play size={16} fill="currentColor" />
                </span>
                {label}
            </button>
            <dialog
                ref={modal}
                className="pc-video"
                aria-label={label}
                onClose={() => video.current?.pause()}
                onClick={(e) => {
                    if (e.target === e.currentTarget) modal.current?.close();
                }}
            >
                <button className="pc-close" aria-label={fr ? "Fermer" : "Close"} onClick={() => modal.current?.close()}>
                    <X />
                </button>
                <video
                    ref={video}
                    preload="none"
                    playsInline
                    controls
                    poster="/images/fide-presentation-thumbnail.webp"
                    src={process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME + "fide/videopresentation-soustitres-encode.mp4"}
                />
            </dialog>
        </>
    );
}

export function PlanChoice({ fr, title, price, intro, premium }: Language & { title: string; price: number; intro: string; premium: boolean }) {
    const modal = useRef<HTMLDialogElement>(null);
    const label = fr ? "Pack " + title : title + " Pack";
    return (
        <>
            <button className={"pc-btn" + (premium ? "" : " pc-outline")} onClick={() => modal.current?.showModal()}>
                {fr ? "Choisir le " + title : "Choose " + title} <ArrowRight size={20} />
            </button>
            <dialog
                ref={modal}
                aria-label={label}
                onClick={(e) => {
                    if (e.target === e.currentTarget) modal.current?.close();
                }}
            >
                <div className="pc-recap">
                    <button className="pc-close" aria-label={fr ? "Fermer" : "Close"} onClick={() => modal.current?.close()}>
                        <X />
                    </button>
                    <span className="pc-icon">{premium ? <Target /> : <BookOpen />}</span>
                    <h3>
                        {label} · {price} CHF
                    </h3>
                    <b>{intro}</b>
                    <p>
                        {fr ? "Cette page est une démonstration. Aucun paiement ne sera effectué." : "This page is a preview. No payment will be taken."}
                    </p>
                    <a className="pc-btn" href={premium ? "#compilateur" : "#programme"} onClick={() => modal.current?.close()}>
                        {premium ? (fr ? "Explorer le compilateur" : "Explore the generator") : fr ? "Explorer le programme" : "Explore the course"}{" "}
                        <ArrowRight size={18} />
                    </a>
                    <a className="pc-link" href="#conseil" onClick={() => modal.current?.close()}>
                        {fr ? "Demander conseil à Yohann" : "Ask Yohann for advice"}
                    </a>
                </div>
            </dialog>
        </>
    );
}

export function Lesson({ fr }: Language) {
    const [oral, setOral] = useState(false);
    const [answer, setAnswer] = useState<number>();
    const [show, setShow] = useState(false);
    const correct = answer === 1;
    return (
        <section className="pc-split pc-section pc-sample" id="exemple">
            <div>
                <h2>
                    {fr ? "Un rendez-vous " : "A doctor’s "}
                    <em>{fr ? "chez le médecin" : "appointment"}</em>
                </h2>
                <p>
                    {fr
                        ? "Avec le Classique, apprenez les mots pour changer la date. Avec le Premium, jouez la scène au téléphone. Essayez les deux."
                        : "Learn how to change the date with Classic. Then try the phone call yourself with Premium. Try both below."}
                </p>
                <Image src="/images/fide/lessons/la-sante-dialogues-et-vocabulaire.webp" width={210} height={234} alt="" />
            </div>
            <div className="pc-example">
                <div className="pc-switch" role="group" aria-label={fr ? "Choisir un exemple" : "Pick an example"}>
                    <button aria-pressed={!oral} onClick={() => setOral(false)}>
                        <BookOpen size={19} />
                        {fr ? "Classique" : "Classic"}
                    </button>
                    <button aria-pressed={oral} onClick={() => setOral(true)}>
                        <Mic size={19} />
                        Premium
                    </button>
                </div>
                {oral ? (
                    <div>
                        <b>{fr ? "Parler · Scénario A2" : "Speaking · A2 role play"}</b>
                        <h3>{fr ? "Vous appelez le cabinet médical." : "You call the doctor’s office."}</h3>
                        <p>
                            {fr
                                ? "Vous travaillez lundi. Expliquez pourquoi vous ne pouvez pas venir et proposez un autre jour. Répondez à voix haute."
                                : "You have to work on Monday. Explain why you can’t come and suggest a different day. Answer out loud in French."}
                        </p>
                        <button className="pc-btn" aria-expanded={show} onClick={() => setShow(!show)}>
                            {show ? (fr ? "Masquer la réponse" : "Hide answer") : fr ? "Voir une réponse possible" : "See a sample answer"}
                        </button>
                        {show && (
                            <p className="pc-feedback" lang="fr">
                                « Bonjour, j’ai rendez-vous lundi, mais je dois travailler. Est-ce que je peux reporter mon rendez-vous à mercredi ? »
                            </p>
                        )}
                    </div>
                ) : (
                    <div>
                        <b>{fr ? "Vocabulaire · Exercice A2" : "Vocabulary · A2 exercise"}</b>
                        <h3 lang="fr">« Je voudrais reporter mon rendez-vous. »</h3>
                        <p>{fr ? "Que veut dire « reporter » ici ?" : "What does “reporter” mean here?"}</p>
                        <div className="pc-answers" lang="fr">
                            {["Annuler", "Choisir une date plus tardive", "Confirmer"].map((item, i) => (
                                <button
                                    key={item}
                                    aria-pressed={answer === i}
                                    onClick={() => setAnswer(i)}
                                    className={answer === i ? (correct ? "pc-ok" : "pc-wrong") : ""}
                                >
                                    <span>{"ABC"[i]}</span>
                                    {item}
                                    {answer === i && (correct ? <CircleCheck /> : <CircleX />)}
                                </button>
                            ))}
                        </div>
                        <div aria-live="polite">
                            {answer !== undefined && (
                                <p className={"pc-feedback" + (correct ? "" : " pc-wrong")}>
                                    {correct
                                        ? fr
                                            ? "Bravo ! Vous gardez le rendez-vous, mais vous venez plus tard."
                                            : "Correct! You keep the appointment but go at a later date."
                                        : fr
                                          ? "Essayez encore. Vous souhaitez venir un autre jour."
                                          : "Try again. You want to go on another day."}
                                    <button aria-label={fr ? "Recommencer" : "Reset"} onClick={() => setAnswer(undefined)}>
                                        <RotateCcw size={18} />
                                    </button>
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

export function Compiler({ fr }: Language) {
    const [format, setFormat] = useState(0);
    const steps = [
        {
            icon: Mic,
            name: fr ? "Parler" : "Speaking",
            desc: fr ? "Répondre à l’oral et jouer des scénarios" : "Answer aloud and role-play real situations",
        },
        {
            icon: Headphones,
            name: fr ? "Comprendre" : "Listening",
            desc: fr ? "Écouter des dialogues et choisir une réponse" : "Listen to dialogues and choose an answer",
        },
        {
            icon: NotebookPen,
            name: fr ? "Lire et écrire" : "Reading and writing",
            desc: fr ? "Lire des documents et rédiger des messages" : "Read documents and write messages",
        },
    ];
    return (
        <section className="pc-split pc-compiler" id="compilateur">
            <div>
                <div className="pc-kicker">
                    <Target size={19} /> {fr ? "Exclusif au Premium" : "Premium only"}
                </div>
                <h2>
                    {fr ? "Le compilateur " : "The mock exam "}
                    <em>{fr ? "d’examens blancs" : "generator"}</em>
                </h2>
                <p>
                    {fr
                        ? "Choisissez le format. Le compilateur crée un examen blanc en choisissant d’abord les épreuves que vous n’avez pas encore vues. Après chaque examen, retrouvez vos corrections et les leçons à revoir."
                        : "Choose a format. The generator builds your exam, giving priority to tasks you haven’t seen yet. After each exam, see your corrections and which lessons to revisit."}
                </p>
                <Link href="/fide/exams" className="pc-link">
                    {fr ? "Découvrir les épreuves" : "Explore test tasks"} <ArrowRight size={19} />
                </Link>
            </div>
            <div className="pc-exam">
                <h3>{fr ? "Aperçu de votre examen" : "Your exam preview"}</h3>
                <div role="group" className="pc-switch" aria-label={fr ? "Format de l’examen" : "Exam format"}>
                    {(fr ? ["Complet", "Oral seul", "Écrit seul"] : ["Full exam", "Oral only", "Written only"]).map((label, i) => (
                        <button key={label} aria-pressed={format === i} onClick={() => setFormat(i)}>
                            {label}
                        </button>
                    ))}
                </div>
                <div aria-live="polite">
                    {steps
                        .filter((_, i) => !format || (format === 1 ? i < 2 : i === 2))
                        .map(({ icon: Icon, name, desc }) => (
                            <div key={name} className="pc-step">
                                <span>
                                    <Icon size={21} />
                                </span>
                                <div>
                                    <b>{name}</b>
                                    <p>{desc}</p>
                                </div>
                            </div>
                        ))}
                    <div className="pc-step">
                        <span>
                            <Check size={23} />
                        </span>
                        <div>
                            <b>{fr ? "Vos résultats" : "Your results"}</b>
                            <p>{fr ? "Niveau estimé, corrections et points à revoir" : "Estimated level, corrections and areas to work on"}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

const sections = [
    ["exemple", "Exemple", "Example"],
    ["programme", "Programme", "Course"],
    ["compilateur", "Examens", "Exams"],
    ["avis", "Avis", "Reviews"],
    ["conseil", "Contact", "Contact"],
    ["faq", "FAQ", "FAQ"],
] as const;

export function SectionMenu({ fr }: Language) {
    const [active, setActive] = useState("");
    useEffect(() => {
        const targets = sections.map(([id]) => document.getElementById(id));
        const update = () => {
            const current = targets.filter((el) => el && el.getBoundingClientRect().top <= window.innerHeight * 0.36).pop();
            setActive(current?.id ?? sections[0][0]);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);
    return (
        <nav className="pc-menu" aria-label={fr ? "Sommaire du Pack Exam" : "Exam Pack navigation"}>
            {sections.map(([id, french, english]) => (
                <a href={"#" + id} key={id} aria-current={active === id ? "location" : undefined}>
                    {fr ? french : english}
                </a>
            ))}
            <a href="#pack-pricing">
                {fr ? "Les packs" : "Packs"} <ArrowUp size={17} />
            </a>
        </nav>
    );
}

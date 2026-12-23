"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Shuffle } from "lucide-react";
import type { PackCopy } from "../copy";
import type { PackPageData } from "../data";
import { Title } from "./ui";

type Topic = { title: string; art: string; level?: string };
type Part = "a2" | "branch" | "listen" | "write";
type Format = "full" | "oral" | "written";
const lesson = (slug: string) => `/images/fide/lessons/${slug}.webp`;
const own = (name: string) => `/images/fide/pack-fide-opus/${name}.webp`;

// De vrais sujets des réserves (aucun scénario marqué « Réservé au Premium » dans la base).
const POOLS: Record<Part, Topic[]> = {
    a2: [
        { title: "La Poste", art: lesson("la-poste-2") },
        { title: "La buanderie", art: lesson("scenario-type-fide-a2") },
        { title: "La banque", art: lesson("la-banque") },
        { title: "Santé", art: lesson("sante-scenarios-types-fide-a2-et-b1") },
        { title: "Les transports", art: lesson("transports-scenario-type-fide-a2") },
        { title: "Les achats", art: lesson("consommation-scenario-type-fide-a2") },
        { title: "Le ménage", art: lesson("le-menage") },
        { title: "L'annonce", art: lesson("telephoner") },
    ],
    branch: [
        { title: "Voisinage et voisins", level: "B1", art: lesson("les-voisins-scenarios-fide-a2-et-b1") },
        { title: "Au magasin de sport", level: "A1", art: lesson("s-inscrire-a-une-activite") },
        { title: "Les réseaux sociaux", level: "B1", art: lesson("scenario-type-fide-b1-reseaux-sociaux") },
        { title: "À la gare", level: "A1", art: lesson("les-transports-le-train") },
        { title: "Voyage et excursion", level: "B1", art: lesson("voyages-scenario-type-fide-b1") },
        { title: "À la commune", level: "A1", art: lesson("administration-scenarios-types-fide-a2-et-b1") },
        { title: "Le sport", level: "B1", art: lesson("scenarios-types-fide-a2-et-b1-les-loisirs-et-le-sport") },
        { title: "Chercher un emploi", level: "B1", art: lesson("scenarios-types-fide-a2-et-b1-le-travail") },
    ],
    listen: [
        { title: "Problème de voiture", art: lesson("la-voiture-et-problemes") },
        { title: "Visite d'appartement", art: lesson("dialogues-complementaires") },
        { title: "Médias et loisirs", art: lesson("scenarios-types-fide-a2-et-b1-les-loisirs") },
        { title: "Administration", art: lesson("l-administration-vocabulaire") },
        { title: "Fête de famille", art: lesson("vocabulaire-fetes-et-loisirs") },
        { title: "Mobilité", art: lesson("les-voyages-vocabulaire") },
    ],
    write: [
        { title: "La bibliothèque", art: own("bibliotheque") },
        { title: "Le Recyc'Parc", art: own("recyc-parc") },
        { title: "L'atelier cuisine", art: own("atelier-cuisine") },
        { title: "L'abonnement mobile", art: own("abonnement-telephonique") },
        { title: "Les cours du soir", art: own("cours-du-soir") },
    ],
};
const PARTS: { id: Part; minutes: number }[] = [
    { id: "a2", minutes: 10 },
    { id: "branch", minutes: 10 },
    { id: "listen", minutes: 20 },
    { id: "write", minutes: 60 },
];
const IN: Record<Format, Part[]> = { full: ["a2", "branch", "listen", "write"], oral: ["a2", "branch", "listen"], written: ["write"] };
const TURNS = 6;

/** Une bande par épreuve : elle part du sujet actuel et s'arrête sur un autre, comme un tirage. */
const strip = (pool: Topic[], from: Topic) => {
    const others = pool.filter((topic) => topic !== from).sort(() => Math.random() - 0.5);
    return [from, ...Array.from({ length: TURNS }, (_, index) => others[index % others.length])];
};

export function Compiler({ copy, stock }: { copy: PackCopy["compiler"]; stock: PackPageData["stock"] }) {
    const [format, setFormat] = useState<Format>("full");
    const [reels, setReels] = useState<Record<Part, Topic[]>>({ a2: [POOLS.a2[0]], branch: [POOLS.branch[0]], listen: [POOLS.listen[0]], write: [POOLS.write[0]] });
    const [draw, setDraw] = useState(0);
    const [spinning, setSpinning] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const active = IN[format];

    const spin = () => {
        const next = { ...reels };
        for (const part of active) next[part] = strip(POOLS[part], reels[part][reels[part].length - 1]);
        setReels(next);
        setDraw(draw + 1);
        setSpinning(true);
        clearTimeout(timer.current);
        const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        timer.current = setTimeout(() => setSpinning(false), quick ? 0 : 1150 + active.length * 260);
    };

    return (
        <section id="exam" className="pfo-stage">
            <div className="pfo-wrap">
                <p className="pfo-flag">{copy.only}</p>
                <div className="pfo-stage-head">
                    <div>
                        <Title>{copy.title}</Title>
                        <p className="pfo-lead">{copy.lead}</p>
                    </div>
                    <div className="pfo-controls">
                        <fieldset>
                            <legend className="sr-only">{copy.format}</legend>
                            {(Object.keys(IN) as Format[]).map((id) => (
                                <label key={id}>
                                    <input type="radio" name="pfo-format" checked={format === id} disabled={spinning} onChange={() => setFormat(id)} />
                                    <span>{copy.formats[id]}</span>
                                </label>
                            ))}
                        </fieldset>
                        <button type="button" className="pfo-button is-ink" onClick={spin} aria-disabled={spinning}>
                            <Shuffle aria-hidden size={21} />
                            {copy.draw}
                        </button>
                    </div>
                </div>

                <ol className="pfo-reels" data-spinning={spinning}>
                    {PARTS.map(({ id, minutes }) => {
                        const reel = reels[id];
                        const topic = reel[reel.length - 1];
                        const on = active.includes(id);
                        const order = active.indexOf(id);
                        return (
                            <li key={id} data-on={on}>
                                <p className="pfo-reel-top">
                                    <b>{copy.parts[id]}</b>
                                    {on ? (
                                        <span>
                                            {minutes} {copy.min}
                                        </span>
                                    ) : null}
                                </p>
                                <div className="pfo-reel" aria-hidden>
                                    <div key={on ? draw : "still"} style={{ "--steps": reel.length - 1, "--delay": `${Math.max(0, order) * 260}ms` } as React.CSSProperties}>
                                        {reel.map((item, index) => (
                                            <Image key={index} src={item.art} alt="" width={400} height={400} sizes="260px" loading={index ? "eager" : "lazy"} />
                                        ))}
                                    </div>
                                </div>
                                <p className="pfo-reel-title" lang={on ? "fr" : undefined}>
                                    {on ? (
                                        <span key={topic.title}>
                                            {topic.title}
                                            {topic.level ? <small>{topic.level}</small> : null}
                                        </span>
                                    ) : (
                                        <span className="is-out">{copy.out}</span>
                                    )}
                                </p>
                            </li>
                        );
                    })}
                </ol>
                <div className="pfo-stage-foot">
                    <p className="pfo-total">
                        {copy.total} <b>{copy.durations[format]}</b>
                    </p>
                    <p>{copy.note}</p>
                </div>
                <p className="sr-only" role="status">
                    {draw && !spinning ? `${copy.drawn} : ${active.map((id) => `${copy.parts[id]}, ${reels[id][reels[id].length - 1].title}`).join(" ; ")}` : ""}
                </p>
                <ul className="pfo-stock">
                    {[stock.scenarios, stock.listening, stock.modules].map((count, index) => (
                        <li key={copy.stock[index]}>
                            <b>{count}</b> {copy.stock[index]}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

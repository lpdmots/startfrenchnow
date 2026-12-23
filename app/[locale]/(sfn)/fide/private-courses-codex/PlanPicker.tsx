"use client";

import { useState } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import s from "./courses.module.css";

const descriptions = {
    Boost: {
        fr: [
            "Avant l’examen",
            "Travaillez un ou deux scénarios prioritaires.",
            "Corrigez vos erreurs en direct et repartez avec des conseils pour l’oral.",
            "Cours dès demain selon les disponibilités.",
        ],
        en: [
            "Last-minute practice",
            "Practise one or two key scenarios.",
            "Get immediate corrections and speaking tips.",
            "Book as early as tomorrow, subject to availability.",
        ],
    },
    Essentials: {
        fr: [
            "Les grands thèmes du test",
            "Abordez les principaux thèmes FIDE et pratiquez les jeux de rôle.",
            "Utilisez le vocabulaire du test avec l’aide de votre professeur.",
            "Accès aux scénarios d’entraînement « Parler » et « Écouter » de A1 à B1.",
        ],
        en: [
            "Key exam topics",
            "Cover the main FIDE topics and practise role plays.",
            "Use exam vocabulary with feedback from your teacher.",
            "Access speaking and listening scenarios from A1 to B1.",
        ],
    },
    Mastery: {
        fr: [
            "Préparation intensive",
            "Travaillez tous les scénarios A2 et B1 et enrichissez votre vocabulaire.",
            "Accédez à la liste des sujets récents du test.",
            "Profitez de 50 heures de cours sur Udemy, incluses dans votre formule.",
        ],
        en: [
            "Intensive preparation",
            "Practise all A2 and B1 scenarios and expand your vocabulary.",
            "Get access to recent exam topics.",
            "Study with 50 hours of Udemy courses included in your plan.",
        ],
    },
};
type Option = { plan: string; hours: number; unitPrice: number; amount: number; initialAmount: number };
type Props = { fr: boolean; loggedIn: boolean; previous: number; slug: string; options: Option[] };

export function PlanPicker({ fr, loggedIn, previous, slug, options }: Props) {
    const min = options[0].hours;
    const max = options[options.length - 1].hours;
    const [hours, setHours] = useState(Math.max(min, Math.min(7, max)));
    const offer = options[hours - min] ?? options[0];
    const current = offer.plan as keyof typeof descriptions;
    const locale = fr ? "fr" : "en";
    const callback = encodeURIComponent((fr ? "/fr" : "") + "/fide/private-courses-codex#plans");
    const number = new Intl.NumberFormat(fr ? "fr-CH" : "en-CH", { maximumFractionDigits: 2 });
    const label = fr ? "Heures de cours" : "Lesson hours";
    return (
        <div className={s.picker}>
            <div className={s.choose}>
                <div className={s.hourRow}>
                    <h3>{label}</h3>
                    <div>
                        <button
                            type="button"
                            disabled={hours <= min}
                            onClick={() => setHours(hours - 1)}
                            aria-label={fr ? "Retirer une heure" : "Remove an hour"}
                        >
                            <Minus size={19} />
                        </button>
                        <output htmlFor="course-hours">{hours} h</output>
                        <button
                            type="button"
                            disabled={hours >= max}
                            onClick={() => setHours(hours + 1)}
                            aria-label={fr ? "Ajouter une heure" : "Add an hour"}
                        >
                            <Plus size={19} />
                        </button>
                    </div>
                </div>
                <input
                    id="course-hours"
                    aria-label={label}
                    type="range"
                    min={min}
                    max={max}
                    value={hours}
                    onChange={(event) => setHours(Number(event.target.value))}
                />
                <div className={s.tiers}>
                    {Object.entries(descriptions).map(([name, copy]) => {
                        const group = options.filter((option) => option.plan === name);
                        if (!group.length) return null;
                        const first = group[0].hours,
                            last = group[group.length - 1].hours;
                        return (
                            <button type="button" key={name} aria-pressed={name === current} onClick={() => setHours(first)}>
                                <span>
                                    <b>{name}</b>
                                    <small>{copy[locale][0]}</small>
                                </span>
                                <b>{first === last ? first : first + "–" + last} h</b>
                            </button>
                        );
                    })}
                </div>
                {!loggedIn ? (
                    <p>
                        {fr ? "Déjà élève ?" : "Already a student?"}{" "}
                        <Link className={s.under} href={`/auth/signIn?callbackUrl=${callback}`}>
                            {fr ? "Connectez-vous pour voir votre tarif" : "Sign in to see your price"}
                        </Link>
                    </p>
                ) : (
                    !!previous && <p>{fr ? `Vous avez déjà acheté ${previous} h de cours.` : `You’ve already purchased ${previous} h of lessons.`}</p>
                )}
            </div>
            <div className={s.offer} aria-live="polite">
                <div>
                    <h3>Test {current}</h3>
                    <b>{number.format(offer.unitPrice)} CHF/h</b>
                </div>
                <ul>
                    {descriptions[current][locale].slice(1).map((text) => (
                        <li key={text}>
                            <Check size={19} />
                            {text}
                        </li>
                    ))}
                </ul>
                <div>
                    <b>Total</b>
                    <span>
                        {offer.amount < offer.initialAmount && <del>{number.format(offer.initialAmount)} CHF</del>}
                        <strong>{number.format(offer.amount)} CHF</strong>
                    </span>
                </div>
                <Link prefetch={false} href={`/checkout/${slug}?quantity=${offer.hours}&callbackUrl=${callback}`} className={s.primary}>
                    {fr ? "Acheter" : "Buy"} {offer.hours} h {fr ? "de cours" : "of lessons"}
                    <ArrowRight size={19} />
                </Link>
            </div>
        </div>
    );
}

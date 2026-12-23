import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { Blog } from "./components/Blog";
import { HomeMotion } from "./components/HomeMotion";
import { Contact, Faq, Hero, Meeting, Plans, Reviews, Rita, Social, Teacher, Values, WhyFide } from "./components/Sections";
import { homeCopy } from "./copy";
import "./home-fable.css";

// Version d'essai de la page d'accueil, dans le style du tableau de bord FIDE et des pages de passation.
// Elle sert à comparer avec « / » : pas d'indexation, pas de données structurées.
// Deux offres : Classique (apprendre le français du test) et Premium (s'entraîner et se mesurer).
export const revalidate = 1800;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    const t = await getTranslations({ locale: normalizeLocale(locale), namespace: "Metadata.Home" });
    return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default async function HomeFablePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const locale = normalizeLocale(params.locale);
    setRequestLocale(locale);
    const copy = homeCopy(locale);

    return (
        <div className="hf-root">
            <HomeMotion />
            <Hero copy={copy} />
            <Plans copy={copy} />
            <Meeting copy={copy} />
            <Rita copy={copy} />
            <WhyFide copy={copy} />
            <Values copy={copy} />
            <Social />
            <Teacher copy={copy} />
            <Reviews copy={copy} />
            <Suspense fallback={null}>
                <Blog copy={copy} locale={locale} />
            </Suspense>
            <Faq copy={copy} />
            <Contact copy={copy} />
        </div>
    );
}

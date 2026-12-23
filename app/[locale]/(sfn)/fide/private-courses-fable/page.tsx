// Page d'essai des cours privés FIDE (version Fable), à comparer avec /fide/private-courses. Non indexée.
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { Contact, Faq, Hero, Lesson, Meeting, NextSteps, Pricing, Reviews, Teacher } from "./components/Sections";
import { coursesCopy } from "./copy";
import "./private-courses-fable.css";

// Version d'essai de /fide/private-courses, dans le style du tableau de bord et des pages de passation.
// Elle sert à comparer : pas d'indexation, pas de données structurées.
// Les sections et les textes sont ceux de la page actuelle ; seuls les composants changent.
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    const t = await getTranslations({ locale: normalizeLocale(locale), namespace: "Metadata.FidePrivateCourses" });
    return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default async function PrivateCoursesFablePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const locale = normalizeLocale(params.locale);
    setRequestLocale(locale);
    const copy = coursesCopy(locale);
    const callbackPath = `${locale === "fr" ? "/fr" : ""}/fide/private-courses-fable#pc-formules`;

    return (
        <div className="pc-root">
            <Hero copy={copy} locale={locale} />
            <Teacher copy={copy} />
            <Meeting copy={copy} />
            <Pricing copy={copy} callbackPath={callbackPath} />
            <Lesson copy={copy} />
            <Reviews copy={copy} />
            <Contact copy={copy} />
            <Faq />
            <NextSteps copy={copy} />
        </div>
    );
}

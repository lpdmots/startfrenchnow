import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { fideCopy } from "./copy";
import { Contact, Faq, Guides } from "./components/Closing";
import { Epreuves } from "./components/Epreuves";
import { Hero } from "./components/Hero";
import { Overview } from "./components/Overview";
import { Permits } from "./components/Permits";
import { Hub, Meeting, Pdf, Tips } from "./components/Prepare";
import { fideText } from "./components/ui";
import "./fide-opus.css";

// PAGE D'ESSAI (23.12.2026) : /fide dans le style du tableau de bord et de la passation des examens blancs.
// Sert à comparer plusieurs propositions. Jamais visible sur le site en ligne ni dans les moteurs de recherche.
export const metadata: Metadata = {
    title: "Le test FIDE · essai Opus",
    robots: { index: false, follow: false },
    alternates: { canonical: "/fide" },
};

export default async function FideOpusPage(props: { params: Promise<{ locale: string }> }) {
    if (process.env.VERCEL_ENV === "production") notFound();
    const locale = normalizeLocale((await props.params).locale);
    setRequestLocale(locale);
    const copy = fideCopy(locale);
    const text = await fideText(locale);

    return (
        <div className="fo">
            <Hero text={text} copy={copy.hero} />
            <Overview text={text} copy={copy} />
            <Permits text={text} locale={locale} />
            <Epreuves text={text} copy={copy} />
            <Pdf text={text} copy={copy} />
            <Hub text={text} />
            <Tips text={text} copy={copy} />
            <Meeting text={text} copy={copy} />
            <Guides text={text} copy={copy} />
            <Contact text={text} copy={copy} />
            <Faq text={text} copy={copy} />
        </div>
    );
}

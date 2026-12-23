import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizeLocale } from "@/i18n";
import { getPackPage, PREMIUM_CHECKOUT, PREMIUM_PRICE } from "./data";
import { packCopy } from "./copy";
import { Hero } from "./components/Hero";
import { PageNav } from "./components/PageNav";
import { Intro } from "./components/Intro";
import { Packs } from "./components/PackCards";
import { Programme } from "./components/Programme";
import { LessonTools } from "./components/LessonTools";
import { Compiler } from "./components/Compiler";
import { Training, Verdict } from "./components/Premium";
import { Reviews } from "./components/Reviews";
import { Contact } from "./components/Contact";
import { Faq, NextSteps } from "./components/Closing";
import "./pack-fide-opus.css";

// PAGE D'ESSAI (23.12.2026) : /fide/pack-fide dans le style du tableau de bord et de la passation, avec deux packs.
// Sert à comparer plusieurs propositions. Jamais visible sur le site en ligne ni dans les moteurs de recherche.
export const metadata: Metadata = {
    title: "Pack FIDE · essai Opus",
    robots: { index: false, follow: false },
    alternates: { canonical: "/fide/pack-fide" },
};

export default async function PackFideOpusPage(props: { params: Promise<{ locale: string }> }) {
    if (process.env.VERCEL_ENV === "production") notFound();
    const locale = normalizeLocale((await props.params).locale);
    const copy = packCopy(locale);
    const data = await getPackPage(locale);
    const path = `${locale === "fr" ? "/fr" : ""}/fide/pack-fide-opus#packs`;
    const offers = {
        classic: { price: data.classicPrice, checkout: `/checkout/pack-fide?quantity=1&callbackUrl=${encodeURIComponent(path)}` },
        premium: { price: PREMIUM_PRICE, checkout: PREMIUM_CHECKOUT },
    };

    return (
        <div className="pfo">
            <Hero copy={copy} offers={offers} />
            <PageNav copy={copy.nav} />
            <Intro copy={copy.intro} />
            <Packs copy={copy} data={data} offers={offers} />
            <div className="pfo-land is-classic">
                <Programme copy={copy.programme} modules={data.modules} lessons={data.lessons} beginner={data.beginner} />
                <LessonTools copy={copy.tools} />
            </div>
            <div className="pfo-land is-premium">
                <Compiler copy={copy.compiler} stock={data.stock} />
                <Training copy={copy.training} />
                <Verdict copy={copy} offers={offers} />
            </div>
            <Reviews copy={copy.reviews} locale={locale} />
            <Contact copy={copy.contact} call={copy.call} />
            <Faq copy={copy.faq} diff={PREMIUM_PRICE - data.classicPrice} />
            <NextSteps copy={copy.next} />
        </div>
    );
}

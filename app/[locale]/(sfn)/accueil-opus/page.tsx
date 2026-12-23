import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { homeCopy } from "./copy";
import { getHomePage, PREMIUM_PRICE } from "./data";
import { SceneProvider } from "./components/Scenes";
import { Compiler, Hero, Packs, Paths } from "./components/Offer";
import { Contact, Faq, FreeVideos, Levels, Reasons, Reviews, Rita, Social, Yohann } from "./components/Sections";
import "./accueil-opus.css";

// PAGE D'ESSAI (23.12.2026) : l'accueil dans le style du tableau de bord et de la passation, avec les deux packs.
// Sert à comparer plusieurs propositions. Jamais visible sur le site en ligne ni dans les moteurs de recherche.
export const metadata: Metadata = {
    title: "Accueil · essai Opus",
    robots: { index: false, follow: false },
    alternates: { canonical: "/" },
};

export default async function AccueilOpusPage(props: { params: Promise<{ locale: string }> }) {
    if (process.env.VERCEL_ENV === "production") notFound();
    const locale = normalizeLocale((await props.params).locale);
    setRequestLocale(locale);
    const copy = homeCopy(locale);
    const { classicPrice, counts, posts } = await getHomePage();

    return (
        <div className="ho">
            <SceneProvider>
                <Hero copy={copy.hero} />
                <Packs copy={copy.packs} classicPrice={classicPrice} lessons={counts.lessons} />
            </SceneProvider>
            <Compiler copy={copy.compiler} counts={counts} />
            <Paths copy={copy.paths} />
            <Rita copy={copy.rita} />
            <Levels copy={copy.levels} locale={locale} />
            <Reasons copy={copy.reasons} />
            <Social copy={copy.social} />
            <Yohann copy={copy.yohann} />
            <Reviews copy={copy.reviews} locale={locale} />
            <Contact copy={copy.contact} />
            <FreeVideos copy={copy.videos} posts={posts} locale={locale} />
            <Faq copy={copy.faq} diff={PREMIUM_PRICE - classicPrice} />
        </div>
    );
}

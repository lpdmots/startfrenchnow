// Page d'essai du Pack FIDE (version Fable), à comparer avec /fide/pack-fide. Non indexée.
import type { Metadata } from "next";
import { groq } from "next-sanity";
import { getTranslations } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { client } from "@/app/lib/sanity.client";
import { getFidePackSommaire } from "@/app/serverActions/productActions";
import { getAmount } from "@/app/serverActions/stripeActions";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import { PageThread } from "./components/PageThread";
import { Contact, Faq, Hero, Learn, Method, NextSteps, Pricing, Reviews, Tape, Train } from "./components/Sections";
import { packCopy, SECTION_IDS } from "./copy";
import "./pack-fide-fable.css";

// Version d'essai de /fide/pack-fide, dans le style du tableau de bord et des pages de passation.
// Elle sert à comparer : pas d'indexation, pas de données structurées.
// Deux offres : Classique (le produit « pack-fide » actuel) et Premium (produit à créer, bouton non branché).
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    const t = await getTranslations({ locale, namespace: "Metadata.FidePackFide" });
    return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

const queryProductBySlug = groq`*[_type=='product' && slug.current == $slug][0]`;

export default async function PackFideFablePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const locale = normalizeLocale(params.locale);
    const isFr = locale === "fr";
    const copy = packCopy(locale);
    const steps = SECTION_IDS.map((id, i) => ({ id, name: copy.nav.steps[i] }));

    const [sommaire, product] = await Promise.all([getFidePackSommaire(locale), client.fetch<ProductFetch>(queryProductBySlug, { slug: "pack-fide" })]);

    // Le prix du Classique vient du produit actuel ; sans réponse, on garde le prix décidé.
    const money = (value: number) => (isFr ? `${Math.round(value)} CHF` : `CHF ${Math.round(value)}`);
    let classiquePrice = copy.learn.price;
    let classiqueOld: string | undefined;
    if (product) {
        try {
            const { pricingDetails } = await getAmount(product, "1", "CHF", undefined);
            if (pricingDetails?.currency === "CHF") {
                classiquePrice = money(pricingDetails.amount);
                if (pricingDetails.amount < pricingDetails.initialAmount) classiqueOld = money(pricingDetails.initialAmount);
            }
        } catch (error) {
            console.error("Failed to load pricing for pack-fide:", error);
        }
    }

    // Le nombre de leçons et la durée sont comptés dans le sommaire réel.
    const posts = sommaire.packages.flatMap((pack) => pack.modules).flatMap((mod) => mod.posts);
    const hours = Math.floor(posts.reduce((total, post) => total + (post.durationSec ?? 0), 0) / 3600);
    const callbackPath = `${isFr ? "/fr" : ""}/fide/pack-fide-fable#pk-tarifs`;
    const checkoutUrl = `/checkout/pack-fide?quantity=1&callbackUrl=${encodeURIComponent(callbackPath)}`;

    return (
        <div className="pk-root">
            <Hero copy={copy} />
            <PageThread steps={steps} aria={copy.nav.aria} cta={copy.nav.cta} price={copy.nav.price} offerId="pk-tarifs" />
            <Method copy={copy} />
            <Learn copy={copy} locale={locale} sommaire={sommaire} lessons={posts.length} hours={hours} />
            <Train copy={copy} />
            <Tape />
            <Pricing copy={copy} classiquePrice={classiquePrice} classiqueOld={classiqueOld} checkoutUrl={checkoutUrl} />
            <Reviews copy={copy} />
            <Contact copy={copy} />
            <Faq copy={copy} />
            <NextSteps />
        </div>
    );
}

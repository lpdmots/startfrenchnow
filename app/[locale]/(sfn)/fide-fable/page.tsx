// Page d'essai du guide du test FIDE (version Fable), à comparer avec /fide. Non indexée.
import type { Metadata } from "next";
import { groq } from "next-sanity";
import { getTranslations } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { SanityServerClient } from "@/app/lib/sanity.clientServerDev";
import urlFor from "@/app/lib/urlFor";
import type { Image as SanityImage } from "@/app/types/sfn/blog";
import { GuideTabs } from "./components/GuideTabs";
import { Contact, Exams, Faq, Guides, Hero, Hub, Overview, PdfBand, PermitPath, Tips, type GuideCard } from "./components/Sections";
import { guideCopy, SECTION_IDS } from "./copy";
import "./fide-fable.css";

// Version d'essai de /fide, dans le style du tableau de bord et des pages de passation.
// Elle sert à comparer : pas d'indexation, pas de données structurées.
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    const t = await getTranslations({ locale, namespace: "Metadata.Fide" });
    return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

// Les mêmes guides que sur /fide, dans le même ordre.
const GUIDES = [
    ["fide-test-la-partie-b1-parler", "fideTestB1Speaking"],
    ["fide-a2-oral-reussir-discussion-tache-3", "a2DiscussionTask3"],
    ["fide-exam-jeu-de-role-simulation-a2", "a2RolePlay"],
    ["fide-a2-reussir-description-image-oral-tache-1", "a2PictureTask1"],
    ["5-le-test-fide-l-oral-a2-en-detail", "a2SpeakingDetail"],
    ["6-le-test-fide-l-oral-b1-en-detail", "b1SpeakingDetail"],
] as const;
// En développement, la base de test n'a presque aucun de ces articles : on ajoute deux leçons, comme sur /fide.
const DEV_GUIDES = process.env.NODE_ENV === "development" ? ["test-scenarios-a1", "la-sante-dialogues-et-vocabulaire"] : [];

type GuidePost = { slug: string; title?: string; description?: string; mainImage: SanityImage };

const guidesQuery = groq`
    *[
        _type == 'post'
        && slug.current in $slugs
        && defined(mainImage)
        && dateTime(publishedAt) < dateTime(now())
        && isReady == true
    ]{ "slug": slug.current, title, description, mainImage }
`;

export const revalidate = 3600;

export default async function FideFablePage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const locale = normalizeLocale(params.locale);
    const copy = guideCopy(locale);
    const t = await getTranslations({ locale, namespace: "Fide.FidePageDetailedGuides" });

    let posts: GuidePost[] = [];
    try {
        posts = await SanityServerClient.fetch<GuidePost[]>(guidesQuery, { slugs: [...GUIDES.map(([slug]) => slug), ...DEV_GUIDES] }, { next: { revalidate: 3600 } });
    } catch (error) {
        console.error("Failed to fetch detailed FIDE guides:", error);
    }
    const image = (post: GuidePost) => urlFor(post.mainImage).width(528).height(297).fit("crop").url();
    const guides: GuideCard[] = [
        ...GUIDES.flatMap(([slug, key]) => {
            const post = posts.find((item) => item.slug === slug);
            return post ? [{ slug, title: t(`guides.${key}.title`), description: t(`guides.${key}.description`), image: image(post) }] : [];
        }),
        ...DEV_GUIDES.flatMap((slug) => {
            const post = posts.find((item) => item.slug === slug);
            return post ? [{ slug, title: post.title ?? t("fallbackTitle"), description: post.description ?? t("fallbackDescription"), image: image(post) }] : [];
        }),
    ];

    const tabs = SECTION_IDS.map((id, i) => ({ id, name: copy.tabs.names[i] }));

    return (
        <div className="fg-root">
            <Hero copy={copy} />
            <GuideTabs tabs={tabs} aria={copy.tabs.aria} pdf={copy.tabs.pdf} pdfId="fg-pdf" />
            <Overview copy={copy} />
            <PermitPath copy={copy} locale={locale} />
            <Exams copy={copy} />
            <PdfBand />
            <Hub />
            <Tips copy={copy} />
            <Guides guides={guides} copy={copy} />
            <Contact />
            <Faq />
        </div>
    );
}

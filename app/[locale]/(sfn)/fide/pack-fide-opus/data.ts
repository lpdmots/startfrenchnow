import "server-only";
import { groq } from "next-sanity";
import { client } from "@/app/lib/sanity.client";
import { getAmount } from "@/app/serverActions/stripeActions";
import { getFidePackSommaire } from "@/app/serverActions/productActions";
import { fideIllustration } from "@/app/lib/fideIllustration";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import type { Locale } from "@/i18n";

export const PREMIUM_PRICE = 199;
/** L'adresse de paiement du Premium, quand son produit existera. */
export const PREMIUM_CHECKOUT: string | null = null;

const COUNTS = groq`{
    "classic": *[_type == "fideLesson" && defined(post)].post->slug.current,
    "scenarios": count(*[_type == "fideScenario"]),
    "modules": count(*[_type == "fideReadWriteModule"]),
    "listening": count(*[_type == "fideExam" && competence == "Comprendre"]),
    "beginner": count(*[_type == "productPackage" && referenceKey == "udemy_course_beginner"][0].modules[].posts[])
}`;

export type PackLesson = { slug: string; title: string; minutes: number; free: boolean; premium: boolean };
export type PackModule = { key: string; title: string; art: string; minutes: number; classic: number; lessons: PackLesson[] };

export async function getPackPage(locale: Locale) {
    const [product, counts, sommaire] = await Promise.all([
        client.fetch<ProductFetch | null>(groq`*[_type == "product" && slug.current == "pack-fide"][0]`),
        client.fetch<{ classic: string[]; scenarios: number; modules: number; listening: number; beginner: number | null }>(COUNTS),
        getFidePackSommaire(locale),
    ]);

    let classicPrice = 99;
    try {
        if (product) classicPrice = (await getAmount(product, "1", "CHF", undefined)).pricingDetails?.amount ?? classicPrice;
    } catch (error) {
        console.error("pack-fide-opus : prix indisponible", error);
    }

    // Une vidéo qui a sa page de leçon est dans le Classique ; les autres sont les scénarios corrigés, réservés au Premium.
    const classic = new Set(counts.classic);
    const modules: PackModule[] = sommaire.packages
        .flatMap((p) => p.modules)
        .map((mod) => {
            const lessons = mod.posts
                .filter((post) => !post.hideFromPackListingWithoutAccess)
                .map((post) => ({ slug: post.slug.current, title: post.title, minutes: Math.max(1, Math.round((post.durationSec ?? 0) / 60)), free: !!post.isPreview, premium: !classic.has(post.slug.current) }));
            return {
                key: mod._key,
                title: mod.title ?? "",
                art: lessons.map((l) => fideIllustration(l.slug)).find(Boolean) ?? "/images/videos-section-dashboard.png",
                minutes: lessons.reduce((sum, l) => sum + l.minutes, 0),
                classic: lessons.filter((l) => !l.premium).length,
                lessons,
            };
        })
        .filter((mod) => mod.lessons.length);

    // La base en ligne n'a pas encore les nouvelles épreuves : on garde alors les chiffres du 23.12.2026.
    const stock = { scenarios: counts.scenarios || 43, modules: counts.modules || 50, listening: counts.listening || 88 };
    return { classicPrice, modules, stock, beginner: counts.beginner ?? 0, lessons: modules.reduce((sum, m) => sum + m.classic, 0) };
}
export type PackPageData = Awaited<ReturnType<typeof getPackPage>>;

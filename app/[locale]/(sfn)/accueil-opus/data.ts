import "server-only";
import { groq } from "next-sanity";
import { client } from "@/app/lib/sanity.client";
import { getAmount } from "@/app/serverActions/stripeActions";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import type { Post } from "@/app/types/sfn/blog";

export const PREMIUM_PRICE = 199;
/** Prix décidé pour un examen seul, déduit du Premium pendant 30 jours. */
export const EXAM_PRICE = 49;

const QUERY = groq`{
    "lessons": count(*[_type == "fideLesson" && defined(post)]),
    "scenarios": count(*[_type == "fideScenario"]),
    "modules": count(*[_type == "fideReadWriteModule"]),
    "listening": count(*[_type == "fideExam" && competence == "Comprendre"]),
    "product": *[_type == "product" && slug.current == "pack-fide"][0],
    "posts": *[_type == "post" && dateTime(publishedAt) < dateTime(now()) && isReady == true && "fide" in categories && defined(mainVideo.url) && mainVideo.url != ""] | order(publishedAt desc)[0...3]
}`;

export async function getHomePage() {
    const data = await client.fetch<{ lessons: number; scenarios: number; modules: number; listening: number; product: ProductFetch | null; posts: Post[] }>(QUERY);
    let classicPrice = 99;
    try {
        if (data.product) classicPrice = (await getAmount(data.product, "1", "CHF", undefined)).pricingDetails?.amount ?? classicPrice;
    } catch (error) {
        console.error("accueil-opus : prix indisponible", error);
    }
    // La base en ligne n'a pas encore les nouvelles épreuves : on garde alors les chiffres du 23.12.2026.
    return {
        classicPrice,
        posts: data.posts,
        counts: { lessons: data.lessons || 42, scenarios: data.scenarios || 43, listening: data.listening || 88, modules: data.modules || 50 },
    };
}

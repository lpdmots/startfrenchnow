import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SanityServerClient } from "@/app/lib/sanity.clientServerDev";
import { Link } from "@/i18n/navigation";
import s from "./guide.module.css";

const articles = [
    ["fide-test-la-partie-b1-parler", "fideTestB1Speaking"],
    ["fide-a2-oral-reussir-discussion-tache-3", "a2DiscussionTask3"],
    ["fide-exam-jeu-de-role-simulation-a2", "a2RolePlay"],
    ["fide-a2-reussir-description-image-oral-tache-1", "a2PictureTask1"],
    ["5-le-test-fide-l-oral-a2-en-detail", "a2SpeakingDetail"],
    ["6-le-test-fide-l-oral-b1-en-detail", "b1SpeakingDetail"],
] as const;
type GuidePost = { slug: string; title: string; description: string };

export async function Guides() {
    const t = await getTranslations("Fide.FidePageDetailedGuides");
    const slugs: string[] = articles.map(([slug]) => slug);
    if (process.env.NODE_ENV === "development") slugs.push("test-scenarios-a1", "la-sante-dialogues-et-vocabulaire");
    const published = await SanityServerClient.fetch<GuidePost[]>(
        `*[_type=="post" && slug.current in $slugs && defined(mainImage) && dateTime(publishedAt)<dateTime(now()) && isReady==true]{"slug":slug.current,title,description}`,
        { slugs },
        { next: { revalidate: 3600 } },
    ).catch((err: unknown) => {
        console.error("Guide FIDE", err);
        return [];
    });
    return (
        <section id="fide-guides">
            <h2>
                <em>{t("titleHighlight")}</em> {t("titleSuffix")}
            </h2>
            <p>{t("subtitle")}</p>
            <div className={s.articles}>
                {slugs.map((slug) => {
                    const post = published.find((item) => item.slug === slug);
                    if (!post) return null;
                    const key = articles.find(([path]) => path === slug)?.[1];
                    return (
                        <Link key={slug} href={"/blog/post/" + slug}>
                            <div>
                                <h3>{key ? t(`guides.${key}.title`) : post.title}</h3>
                                <p>{key ? t(`guides.${key}.description`) : post.description}</p>
                            </div>
                            <span className={s.round}>
                                <ArrowUpRight size={19} />
                            </span>
                        </Link>
                    );
                })}
                {!published.length && <p>{t("empty")}</p>}
            </div>
        </section>
    );
}

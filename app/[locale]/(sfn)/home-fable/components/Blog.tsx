import Image from "next/image";
import { groq } from "next-sanity";
import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Play } from "lucide-react";
import type { Locale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import { client } from "@/app/lib/sanity.client";
import urlFor from "@/app/lib/urlFor";
import { localizePosts } from "@/app/lib/utils";
import type { Post } from "@/app/types/sfn/blog";
import type { HomeCopy } from "../copy";

// Même sélection que l'accueil actuel : les trois dernières vidéos FIDE publiées.
const query = groq`
    *[
        _type == 'post'
        && dateTime(publishedAt) < dateTime(now())
        && isReady == true
        && 'fide' in categories
        && defined(mainVideo.url)
        && mainVideo.url != ''
    ] {
        ...,
    } | order(publishedAt desc)[0...3]
`;

const getPosts = unstable_cache(
    async () => {
        try {
            return await client.withConfig({ useCdn: true, timeout: 3500, maxRetries: 0 }).fetch<Post[]>(query);
        } catch (error) {
            console.error("[home-fable] FIDE videos fetch failed", error);
            return [] as Post[];
        }
    },
    ["home-fide-video-posts"],
    { revalidate: 1800, tags: ["home-fide-video-posts"] },
);

export async function Blog({ copy, locale }: { copy: HomeCopy; locale: Locale }) {
    const t = await getTranslations({ locale, namespace: "BlogHome" });
    const posts = localizePosts(await getPosts(), locale);
    if (!posts.length) return null;

    return (
        <section className="hf-section hf-blog">
            <div className="hf-wrap">
                <header className="hf-head is-row" data-hf-reveal>
                    <h2 className="hf-h2">
                        {copy.titles.blog.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}
                    </h2>
                    <Link href="/fide/videos?package=free" className="hf-btn is-line">
                        {t("button")}
                        <ArrowRight size={19} aria-hidden />
                    </Link>
                </header>
                <ul className="hf-posts">
                    {posts.map((post, i) => {
                        const base = post.categories?.[0] === "pack_fide" ? "/fide/videos/" : "/blog/post/";
                        return (
                            <li key={post._id} data-hf-reveal style={{ "--hf-i": i } as React.CSSProperties}>
                                <Link href={base + post.slug.current}>
                                    <span className="hf-post-image">
                                        {post.mainImage && <Image src={urlFor(post.mainImage).width(720).url()} alt="" width={720} height={405} sizes="(min-width: 900px) 360px, 92vw" />}
                                        <i>
                                            <Play size={16} aria-hidden />
                                        </i>
                                    </span>
                                    <b>{post.title}</b>
                                    <p>{post.description}</p>
                                    <span className="hf-post-go">
                                        {copy.blog.watch}
                                        <ArrowRight size={17} aria-hidden />
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

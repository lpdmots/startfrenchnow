import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronDown, GraduationCap, Instagram, Youtube } from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { client } from "@/app/lib/sanity.client";
import urlFor from "@/app/lib/urlFor";
import type { Post } from "@/app/types/sfn/blog";
import { sharedFideReviews } from "../fide/components/ReviewsFide";
import { Video } from "./Activities";

type Language = { fr: boolean };

export async function Community({ fr }: Language) {
    const t = await getTranslations("HomeSocialProofBand");
    const socials = [
        ["youtube", "YouTube", Youtube, "https://www.youtube.com/@startfrenchnow"],
        ["tiktok", "TikTok", FaTiktok, "https://www.tiktok.com/@startfrenchnow"],
        ["instagram", "Instagram", Instagram, "https://www.instagram.com/startfrenchnow"],
        ["udemy", "Udemy", GraduationCap, "https://www.udemy.com/user/yohann-coussot/"],
    ] as const;
    return (
        <section id="whoami" className="hc-section">
            <div className="hc-profile">
                <Image src="/images/yoh-coussot.png" width={380} height={380} alt="Yohann Coussot" />
                <div>
                    <h2>
                        {fr ? "Bonjour, moi c’est " : "Hi, I’m "}
                        <em>Yohann</em>
                    </h2>
                    <p>
                        {fr
                            ? "J’enseigne le français depuis 16 ans. Depuis plus de 8 ans, j’accompagne des élèves qui préparent le test FIDE. Ensemble, on travaille des situations que vous vivez vraiment en Suisse, comme appeler le médecin ou parler à votre régie."
                            : "I’ve been teaching French for 16 years and helping students prepare for the FIDE test for over 8 years. Together we practise everyday situations in Switzerland, such as calling your doctor or talking to your property manager."}
                    </p>
                    <a className="hc-btn" href="#ContactForFIDECourses">
                        {fr ? "Échanger avec moi" : "Talk to me"}
                        <ArrowRight size={18} />
                    </a>
                </div>
            </div>
            <div className="hc-social">
                {socials.map(([id, name, Icon, url]) => (
                    <a key={id} href={url} target="_blank" rel="noreferrer">
                        <Icon size={24} />
                        <span>
                            <b>{t(`items.${id}.count`)}</b> {name}
                        </span>
                        <ArrowUpRight size={17} />
                    </a>
                ))}
            </div>
        </section>
    );
}

export function Reviews({ fr }: Language) {
    const rita = sharedFideReviews.find((r) => r.isVideo);
    const reviews = sharedFideReviews.filter((r) => ["Javier", "Selahattin", "Paula"].includes(r.userName));
    return (
        <section id="HomeReviews" className="hc-section">
            <h2>
                {fr ? (
                    <>
                        Ils ont passé le <em>test FIDE</em>
                    </>
                ) : (
                    <>
                        Meet our <em>FIDE students</em>
                    </>
                )}
            </h2>
            <div className="hc-reviews">
                {rita && (
                    <div>
                        <Video fr={fr} rita />
                        <div>
                            <div className="hc-label">{fr ? "Témoignage vidéo" : "Video story"}</div>
                            <h3>{fr ? "Rita, de A2 à B1 en 7 cours" : "Rita, from A2 to B1 in 7 lessons"}</h3>
                            <p lang="en">“{rita.title}”</p>
                            <b>
                                {fr ? "Résultat" : "Score"} · {rita.score} %
                            </b>
                        </div>
                    </div>
                )}
                <div>
                    {reviews.map((review) => (
                        <details key={review.userName}>
                            <summary>
                                <span>
                                    {review.userName} · {review.progressTo}
                                    <strong>{review.title}</strong>
                                </span>
                                <ChevronDown size={22} />
                            </summary>
                            {review.modalComment || review.comment}
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

type Article = Pick<Post, "title" | "title_en" | "mainImage" | "slug" | "categories">;
export async function Resources({ fr }: Language) {
    const posts = await client
        .withConfig({ useCdn: true, timeout: 3500, maxRetries: 0 })
        .fetch<Article[]>(
            `*[_type == 'post' && dateTime(publishedAt) < dateTime(now()) && isReady == true &&
          'fide' in categories && defined(mainVideo.url) && mainVideo.url != '' && defined(slug.current)]
          | order(publishedAt desc)[0...3]{title,title_en,mainImage,slug,categories}`,
            {},
            { next: { revalidate: 1800, tags: ["home-fide-video-posts"] } },
        )
        .catch(() => []);
    return (
        <section className="hc-section">
            <div className="hc-heading">
                <h2>{fr ? "Ressources gratuites" : "Free resources"}</h2>
                <Link href="/fide/videos?package=free" className="hc-link">
                    {fr ? "Toutes les vidéos" : "All videos"}
                    <ArrowRight size={18} />
                </Link>
            </div>
            <div className="hc-resources">
                {posts.map((post) => (
                    <Link
                        prefetch={false}
                        key={post.slug.current}
                        href={(post.categories[0] === "pack_fide" ? "/fide/videos/" : "/blog/post/") + post.slug.current}
                    >
                        {post.mainImage?.asset && (
                            <Image src={urlFor(post.mainImage).width(780).url()} width={780} height={440} alt="" sizes="(max-width:760px) 90vw, 390px" />
                        )}
                        <h3>
                            {fr ? post.title : post.title_en || post.title}
                            <ArrowUpRight size={21} />
                        </h3>
                    </Link>
                ))}
                {posts.length < 3 && (
                    <Link href="/fide" className="hc-guide">
                        <Image src="/images/hero-fide4.avif" width={780} height={440} alt="" sizes="(max-width:760px) 90vw, 390px" />
                        <h3>
                            {fr ? "Le guide du test FIDE en Suisse" : "Your guide to the FIDE test in Switzerland"}
                            <ArrowUpRight size={21} />
                        </h3>
                    </Link>
                )}
            </div>
        </section>
    );
}

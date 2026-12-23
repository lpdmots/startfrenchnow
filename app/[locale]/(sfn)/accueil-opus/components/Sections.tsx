import { Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ReviewAvatar } from "@/app/components/common/ReviewAvatar.mjs";
import { getFideReviewCertificateUrl, sortFideReviews } from "@/app/lib/fideReviews.mjs";
import urlFor from "@/app/lib/urlFor";
import { localizePosts } from "@/app/lib/utils";
import type { Post } from "@/app/types/sfn/blog";
import type { Locale } from "@/i18n";
import { BookFirstMeeting } from "../../fide/components/BookFirstMeeting";
import { sharedFideReviews, type SharedFideReview } from "../../fide/components/ReviewsFide";
import { fill, type HomeCopy } from "../copy";
import { ContactForm } from "./ContactForm";
import { ReviewWall } from "./ReviewWall";
import { Circled, linked, marked, Title } from "./ui";
import { Video } from "./Video";

const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";

export function Rita({ copy }: { copy: HomeCopy["rita"] }) {
    const rita = (sharedFideReviews as SharedFideReview[]).find((review) => review.isVideo);
    if (!rita?.videoUrl) return null;
    return (
        <section className="ho-section">
            <div className="ho-wrap ho-rita">
                <Video
                    className="is-tall"
                    src={cloud + rita.videoUrl}
                    poster={rita.videoThumbnail ?? ""}
                    captions={rita.subtitleENUrl ? cloud + rita.subtitleENUrl : undefined}
                    play={copy.play}
                    label={copy.video}
                />
                <div>
                    <Title>{copy.title}</Title>
                    <blockquote lang="en">“{rita.title}”</blockquote>
                    <dl className="ho-climb">
                        <div>
                            <dt>{copy.before}</dt>
                            <dd>{rita.progressFrom}</dd>
                        </div>
                        <div>
                            <dt>{copy.after}</dt>
                            <dd>
                                <Circled className="is-mint is-big">{rita.progressTo}</Circled>
                                <span>
                                    <b>{fill(`${rita.score} %`)}</b> {copy.score}
                                </span>
                            </dd>
                        </div>
                    </dl>
                    <p>{copy.lessons}</p>
                    <details>
                        <summary className="ho-link">{copy.more}</summary>
                        <div lang="en">{rita.modalComment}</div>
                    </details>
                </div>
            </div>
        </section>
    );
}

export function Levels({ copy, locale }: { copy: HomeCopy["levels"]; locale: Locale }) {
    const sem = `https://www.sem.admin.ch/sem/${locale === "fr" ? "fr" : "en"}/home/integration-einbuergerung/mein-beitrag/zugewandert/sprache.html`;
    return (
        <section className="ho-section ho-levels">
            <div className="ho-wrap">
                <div className="ho-levels-side">
                    <Title>{copy.title}</Title>
                    <p className="ho-lead">{copy.lead}</p>
                    <Image src="/images/home-opus/permis.webp" alt="" width={1200} height={998} sizes="(max-width: 800px) 90vw, 480px" />
                </div>
                <div className="ho-sheet ho-official">
                    <table>
                        <caption>{copy.sheet}</caption>
                        <thead>
                            <tr>
                                <td />
                                <th scope="col">{copy.oral}</th>
                                <th scope="col">{copy.written}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {copy.rows.map(([name, text, oral, written]) => (
                                <tr key={name}>
                                    <th scope="row">
                                        <b>{name}</b>
                                        {text}
                                    </th>
                                    <td>
                                        <Circled>{oral}</Circled>
                                    </td>
                                    <td>{written ? <Circled className="is-blue">{written}</Circled> : <span className="ho-none">{copy.none}</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p>{fill(copy.caveat)}</p>
                    <nav>
                        <Link href="/fide" className="ho-link">
                            {copy.links.test} <ArrowRight aria-hidden size={18} />
                        </Link>
                        <a href={sem} target="_blank" rel="noopener noreferrer" className="ho-link is-quiet">
                            {copy.links.sem} <ArrowUpRight aria-hidden size={18} />
                        </a>
                        <a href={`https://fide-service.ch/${locale}/home`} target="_blank" rel="noopener noreferrer" className="ho-link is-quiet">
                            {copy.links.official} <ArrowUpRight aria-hidden size={18} />
                        </a>
                    </nav>
                </div>
            </div>
        </section>
    );
}

export function Reasons({ copy }: { copy: HomeCopy["reasons"] }) {
    return (
        <section className="ho-section">
            <div className="ho-wrap ho-reasons">
                <Title>{copy.title}</Title>
                <Image src="/images/home-opus/parler.webp" alt="" width={1064} height={677} sizes="(max-width: 800px) 92vw, 640px" />
                <ul>
                    {copy.items.map(([title, text]) => (
                        <li key={title}>
                            <h3>{title}</h3>
                            <p>{linked(text)}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

const SOCIAL = {
    youtube: "https://www.youtube.com/@startfrenchnow",
    tiktok: "https://www.tiktok.com/@startfrenchnow",
    instagram: "https://www.instagram.com/startfrenchnow",
    udemy: "https://www.udemy.com/user/yohann-coussot/",
} as const;

export function Social({ copy }: { copy: HomeCopy["social"] }) {
    return (
        <section className="ho-section">
            <div className="ho-wrap ho-social">
                <h2>{copy.title}</h2>
                <ul>
                    {(Object.keys(SOCIAL) as (keyof typeof SOCIAL)[]).map((key) => (
                        <li key={key}>
                            <a href={SOCIAL[key]} target="_blank" rel="noopener noreferrer">
                                <b>{copy.items[key][0]}</b>
                                <span>
                                    {copy.items[key][1]} <ArrowUpRight aria-hidden size={18} />
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export function Yohann({ copy }: { copy: HomeCopy["yohann"] }) {
    return (
        <section id="whoami" className="ho-section">
            <div className="ho-wrap">
                <div className="ho-yohann">
                    <div>
                        <h2 className="ho-h2">{marked(copy.title)}</h2>
                        <p>{copy.text}</p>
                        <dl>
                            {copy.facts.map(([value, text]) => (
                                <div key={value}>
                                    <dt>{value}</dt>
                                    <dd>{fill(text)}</dd>
                                </div>
                            ))}
                        </dl>
                        <BookFirstMeeting label={copy.cta} className="ho-meet" />
                    </div>
                    <Image src="/images/yoh-coussot-red.png" alt={copy.photo} width={1755} height={1755} sizes="(max-width: 800px) 92vw, 560px" />
                </div>
            </div>
        </section>
    );
}

/** Quelques avis contiennent un « \n » écrit en toutes lettres. */
const withoutBreaks = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return node.replace(/\s*\\n\s*/g, " ");
    if (isValidElement<{ children?: ReactNode }>(node) && typeof node.props.children === "string") return cloneElement(node, undefined, withoutBreaks(node.props.children));
    return node;
};

export function Reviews({ copy, locale }: { copy: HomeCopy["reviews"]; locale: Locale }) {
    const reviews = (sortFideReviews(sharedFideReviews) as SharedFideReview[])
        .filter((review) => !review.isVideo)
        .slice(0, 24)
        .map((review) => ({
            id: `${review.userName}-${review.date ?? review.title}`,
            name: review.userName,
            avatar: (
                <ReviewAvatar key="avatar" size="modal">
                    {review.userImage}
                </ReviewAvatar>
            ),
            title: review.title,
            text: <Fragment key="text">{withoutBreaks(review.modalComment ?? review.comment)}</Fragment>,
            score: review.score,
            level: review.progressTo,
            date: review.date ? new Date(review.date).toLocaleDateString(locale === "fr" ? "fr-CH" : "en-GB", { month: "long", year: "numeric", timeZone: "Europe/Zurich" }) : undefined,
            certificate: getFideReviewCertificateUrl(review.certificat, cloud) ?? undefined,
        }));
    return (
        <section id="reviews" className="ho-section">
            <div className="ho-wrap">
                <Title>{copy.title}</Title>
                <p className="ho-lead">{copy.lead}</p>
                <ReviewWall reviews={reviews} labels={{ list: copy.list, score: copy.score, certificate: copy.certificate, level: copy.level }} />
            </div>
        </section>
    );
}

export function Contact({ copy }: { copy: HomeCopy["contact"] }) {
    return (
        <section id="contact" className="ho-section ho-contact">
            <div className="ho-wrap">
                <div>
                    <Title>{copy.title}</Title>
                    <p className="ho-lead">{copy.lead}</p>
                    <Image src="/images/fide/lessons/telephoner.webp" alt="" width={646} height={800} sizes="300px" />
                    <p>{fill(copy.or)}</p>
                    <BookFirstMeeting label={copy.book} className="ho-meet" />
                </div>
                <ContactForm copy={copy} />
            </div>
        </section>
    );
}

export function FreeVideos({ copy, posts, locale }: { copy: HomeCopy["videos"]; posts: Post[]; locale: Locale }) {
    if (!posts.length) return null;
    return (
        <section className="ho-section">
            <div className="ho-wrap">
                <div className="ho-videos-head">
                    <div>
                        <Title>{copy.title}</Title>
                        <p className="ho-lead">{copy.lead}</p>
                    </div>
                    <Link href="/fide/videos?package=free" className="ho-link">
                        {copy.all} <ArrowRight aria-hidden size={18} />
                    </Link>
                </div>
                <ul className="ho-videos">
                    {localizePosts(posts, locale).map((post) => (
                        <li key={post._id}>
                            <Link href={`/blog/post/${post.slug.current}`}>
                                <span className="ho-thumb">
                                    <Image src={urlFor(post.mainImage).width(900).url()} alt="" fill sizes="(max-width: 800px) 92vw, 560px" />
                                    <span className="ho-round">
                                        <Play aria-hidden size={18} fill="currentColor" />
                                    </span>
                                </span>
                                <h3>{fill(post.title.replace(/^\d+\s*-\s*/, ""))}</h3>
                                <p>{post.description}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export function Faq({ copy, diff }: { copy: HomeCopy["faq"]; diff: number }) {
    return (
        <section id="faq" className="ho-section ho-last">
            <div className="ho-wrap ho-faq">
                <Title>{copy.title}</Title>
                <Image src="/images/fide/lessons/exprimer-l-opposition.webp" alt="" width={625} height={621} sizes="230px" />
                <div>
                    {copy.items.map(([question, answer]) => (
                        <details key={question} name="ho-faq">
                            <summary>{fill(question)}</summary>
                            <p>{linked(answer, { diff })}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

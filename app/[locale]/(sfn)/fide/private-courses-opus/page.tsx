import type { Metadata } from "next";
import { cloneElement, Fragment, isValidElement, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { ReviewAvatar } from "@/app/components/common/ReviewAvatar.mjs";
import { getFideReviewCertificateUrl, sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { getFidePreparationClassProducts } from "@/app/serverActions/sanityReadActions";
import { sharedFideReviews, type SharedFideReview } from "../components/ReviewsFide";
import { pageCopy } from "./copy";
import { Hero } from "./components/Hero";
import { Call, Why } from "./components/Why";
import { Mix, Plans } from "./components/Plans";
import { Lesson } from "./components/Lesson";
import { Results, type Review } from "./components/Results";
import { Contact, type ContactTexts } from "./components/Contact";
import { Faq, Next } from "./components/Closing";
import { marked } from "./components/Pen";
import "./private-courses-opus.css";

// PAGE D'ESSAI (23.12.2026) : /fide/private-courses dans le style du tableau de bord FIDE et de la passation.
// Sert à comparer plusieurs propositions. Jamais visible sur le site en ligne ni dans les moteurs de recherche.
export const metadata: Metadata = {
    title: "Cours privés FIDE · essai Opus",
    robots: { index: false, follow: false },
    alternates: { canonical: "/fide/private-courses" },
};

/** Quelques avis contiennent un « \n » écrit en toutes lettres. */
const withoutBreaks = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return node.replace(/\s*\\n\s*/g, " ");
    if (isValidElement<{ children?: ReactNode }>(node) && typeof node.props.children === "string") return cloneElement(node, undefined, withoutBreaks(node.props.children));
    return node;
};

const loadReviews = (locale: string): Review[] => {
    const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
    return (sortFideReviews(sharedFideReviews) as SharedFideReview[]).map((review) => ({
        id: `${review.userName}-${review.date ?? review.title}`,
        name: review.userName,
        avatar: (
            <ReviewAvatar key="avatar" size="compact">
                {review.userImage}
            </ReviewAvatar>
        ),
        title: review.title,
        comment: <Fragment key="comment">{withoutBreaks(review.comment)}</Fragment>,
        full: review.modalComment ? <Fragment key="full">{withoutBreaks(review.modalComment)}</Fragment> : undefined,
        lessons: review.lessons,
        score: review.score,
        from: review.progressFrom !== review.progressTo ? review.progressFrom : undefined,
        to: review.progressTo,
        date: review.date ? new Date(review.date).toLocaleDateString(locale === "fr" ? "fr-CH" : "en-GB", { month: "long", year: "numeric", timeZone: "Europe/Zurich" }) : undefined,
        certificate: getFideReviewCertificateUrl(review.certificat, cloud),
        video: review.isVideo && review.videoUrl ? { src: cloud + review.videoUrl, poster: review.videoThumbnail, captions: review.subtitleENUrl ? cloud + review.subtitleENUrl : undefined } : undefined,
    }));
};

/** Même choix de produit que PriceSliderFide : celui qui se vend à l'heure, avec ses paliers. */
const loadProduct = async () => {
    const products = await getFidePreparationClassProducts();
    return products.find((product) => (product.maxQuantity || 0) > 1 || product.pricingDetails?.some(({ plans }) => (plans?.length ?? 0) > 1)) ?? products[0] ?? null;
};

export default async function PrivateCoursesOpusPage(props: { params: Promise<{ locale: string }> }) {
    if (process.env.VERCEL_ENV === "production") notFound();
    const locale = normalizeLocale((await props.params).locale);
    setRequestLocale(locale);
    const copy = pageCopy(locale);
    const t = await getTranslations("Fide");
    const product = await loadProduct();
    const reviews = loadReviews(locale);
    const students = reviews.flatMap(({ id, name, avatar, lessons, from, to, score }) => (lessons ? [{ id, name, avatar, lessons, from, to, score }] : []));
    const path = `${locale === "fr" ? "/fr" : ""}/fide/private-courses-opus`;

    return (
        <div className="cpo">
            <Hero copy={copy.hero} />
            <Why copy={copy.why} />
            <Call copy={copy.call} />
            <Plans copy={copy} product={product} students={students} path={path} />
            <Mix copy={copy.mix} />
            <Lesson copy={copy.lesson} />
            <section id="reviews" className="cpo-section cpo-reviews">
                <div className="cpo-wrap">
                    <h2>{marked(t.raw("ReviewsFide.title"))}</h2>
                    <p className="cpo-lead">
                        {copy.results.title} {copy.results.pick}
                    </p>
                    <Results reviews={reviews} first={reviews.find(({ video }) => video)?.id ?? reviews[0].id} copy={copy.results} />
                </div>
            </section>
            <Contact copy={copy.contact} texts={t.raw("ContactForFideCourses") as ContactTexts} book={t("HeroFide.buttonPrimary")} />
            <Faq />
            <Next />
        </div>
    );
}

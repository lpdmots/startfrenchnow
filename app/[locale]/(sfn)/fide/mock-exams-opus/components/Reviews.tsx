import { cloneElement, Fragment, isValidElement, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ReviewAvatar } from "@/app/components/common/ReviewAvatar.mjs";
import { sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews, type SharedFideReview } from "../../components/ReviewsFide";
import type { OpusCopy } from "../copy";
import { ReviewRail } from "./ReviewRail";
import { richTitle } from "./ui";

/** Quelques avis contiennent un « \n » écrit en toutes lettres. */
const withoutBreaks = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return node.replace(/\s*\\n\s*/g, " ");
    if (isValidElement<{ children?: ReactNode }>(node) && typeof node.props.children === "string") return cloneElement(node, undefined, withoutBreaks(node.props.children));
    return node;
};

export function Reviews({ copy, locale }: { copy: OpusCopy; locale: string }) {
    const t = useTranslations("Fide.MockExamsPage.Reviews");
    const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
    const reviews = (sortFideReviews(sharedFideReviews) as SharedFideReview[]).map((review) => ({
        id: `${review.userName}-${review.date ?? review.title}`,
        name: review.userName,
        avatar: (
            <ReviewAvatar key="avatar" size="compact">
                {review.userImage}
            </ReviewAvatar>
        ),
        title: review.title,
        comment: <Fragment key="comment">{withoutBreaks(review.comment)}</Fragment>,
        full: <Fragment key="full">{withoutBreaks(review.modalComment ?? review.comment)}</Fragment>,
        score: review.score,
        from: review.progressFrom !== review.progressTo ? review.progressFrom : undefined,
        to: review.progressTo,
        date: review.date ? new Date(review.date).toLocaleDateString(locale === "fr" ? "fr-CH" : "en-GB", { month: "long", year: "numeric", timeZone: "Europe/Zurich" }) : undefined,
        video: review.isVideo && review.videoUrl ? { src: cloud + review.videoUrl, poster: review.videoThumbnail, captions: review.subtitleENUrl ? cloud + review.subtitleENUrl : undefined } : undefined,
    }));

    return (
        <section id="reviews" className="mxo-section mxo-reviews">
            <ReviewRail
                reviews={reviews}
                labels={{ read: copy.readReview, watch: copy.watchReview, previous: copy.previous, next: copy.next, close: copy.close, score: copy.score }}
                heading={
                    <div key="heading">
                        <h2 className="mxo-h2">{t.rich("title", richTitle)}</h2>
                        <p className="mxo-lead">{t("subtitle")}</p>
                    </div>
                }
            />
        </section>
    );
}

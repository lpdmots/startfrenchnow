import { cloneElement, Fragment, isValidElement, type ReactNode } from "react";
import { ReviewAvatar } from "@/app/components/common/ReviewAvatar.mjs";
import { sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews, type SharedFideReview } from "../../components/ReviewsFide";
import type { PackCopy } from "../copy";
import { ReviewRail } from "./ReviewRail";
import { Title } from "./ui";

/** Quelques avis contiennent un « \n » écrit en toutes lettres. */
const withoutBreaks = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return node.replace(/\s*\\n\s*/g, " ");
    if (isValidElement<{ children?: ReactNode }>(node) && typeof node.props.children === "string") return cloneElement(node, undefined, withoutBreaks(node.props.children));
    return node;
};

export function Reviews({ copy, locale }: { copy: PackCopy["reviews"]; locale: string }) {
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
        <section id="reviews" className="pfo-section pfo-reviews">
            <ReviewRail
                reviews={reviews}
                labels={copy}
                heading={
                    <div key="heading">
                        <Title>{copy.title}</Title>
                        <p className="pfo-lead">{copy.lead}</p>
                    </div>
                }
            />
        </section>
    );
}

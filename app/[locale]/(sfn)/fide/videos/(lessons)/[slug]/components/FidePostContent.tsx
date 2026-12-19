"use client";
import Image from "next/image";
import { fideIllustration } from "@/app/lib/fideIllustration";
import urlFor from "@/app/lib/urlFor";
import { Post } from "@/app/types/sfn/blog";
import { PortableText } from "@portabletext/react";
import { useLocale, useTranslations } from "next-intl";
import { Locale } from "@/i18n";
import { CATEGORIESCOLORS } from "@/app/lib/constantes";
import { RichTextComponents } from "@/app/components/sanity/RichTextComponents";
import { Link } from "@/i18n/navigation";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import VideoProgressPlayer from "./VideoProgressPlayer";
import { ManualWatched } from "./ManualWatched";
import SommaireModal from "@/app/components/common/SommaireModal";
import { FidePackSommaire } from "@/app/serverActions/productActions";
import { CoursesAccordionClient } from "../../../../components/CoursesAccordionClient";
import { LessonSommaire } from "./LessonSommaire";
import clsx from "clsx";
import OfficialFideSourceNotice from "@/app/components/sfn/post/OfficialFideSourceNotice";
import { useRef } from "react";
import type { FideLesson, FideLessonResults } from "@/app/types/fide/lesson";
import FideLessonView, { VideoOnlyHeader } from "./lesson/FideLessonView";
import { LessonSource } from "./lesson/LessonSource";

const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME;

function FidePostContent({
    post,
    previous,
    next,
    hasPack,
    fidePackSommaire,
    linkPrefix, // pour avoir le bon link vers la vidéo
    progressType = "pack_fide", // pour suivre la progression du user
    lesson = null, // page de leçon FIDE (résumé, mots, exercices, cartes), lue côté serveur après contrôle d'accès
    lessonResults = {},
    isPackArticle = false,
}: {
    post: Post;
    previous: string | null;
    next: string | null;
    hasPack: boolean;
    fidePackSommaire: FidePackSommaire;
    linkPrefix?: string;
    progressType?: string;
    lesson?: FideLesson | null;
    lessonResults?: FideLessonResults;
    isPackArticle?: boolean;
}) {
    const locale = useLocale() as Locale;
    const { title, categories, mainVideo, mainImage, body } = post;
    const illustration = fideIllustration(post.slug?.current);
    const illustratedSummary = !!lesson?.summary?.length;
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const header = {
        title,
        locale,
        duration: post.durationSec,
        levels: post.level,
        watched: hasPack && (
            <div className="hidden lg:block">
                <ManualWatched postId={post._id} progressType={progressType} />
            </div>
        ),
    };

    return (
        <div className="space-y-8">
            <div>
                {mainVideo ? (
                    <div className="mt-12 sm:mt-4">
                        <div className="cms-featured-image-wrapper image-wrapper border-radius-30px mx-auto relative" style={{ width: "100%", lineHeight: 0 }}>
                            <VideoProgressPlayer
                                postId={post._id}
                                src={cloudFrontDomain + mainVideo.url}
                                poster={mainImage ? urlFor(mainImage).url() : undefined}
                                className="w-full"
                                controls
                                progressType={progressType}
                                subtitleFRUrl={mainVideo.subtitleFr ? cloudFrontDomain + mainVideo.subtitleFr : undefined}
                                subtitleENUrl={mainVideo.subtitleEn ? cloudFrontDomain + mainVideo.subtitleEn : undefined}
                                externalRef={lesson ? videoRef : undefined}
                            />

                            {previous && (
                                <Link href={previous} className="hidden -left-2 sm:flex items-center justify-center center-y ">
                                    <span className="hidden sm:inline-block translate_on_hover">
                                        <LuChevronLeft size={50} color="var(--neutral-800)" />
                                    </span>
                                </Link>
                            )}

                            {next && (
                                <Link href={next} className="hidden -right-2 sm:flex items-center justify-center center-y">
                                    <span className="translate_on_hover">
                                        <LuChevronRight size={50} color="var(--neutral-800)" />
                                    </span>
                                </Link>
                            )}
                        </div>
                    </div>
                ) : mainImage ? (
                    <div className="cms-featured-image-wrapper image-wrapper border-radius-30px mx-auto mt-6" style={{ maxWidth: "800px" }}>
                        <Image
                            src={urlFor(mainImage).url()}
                            height={800}
                            width={800}
                            loading="eager"
                            alt={title}
                            className="w-full h-auto object-contain rounded-lg"
                        />
                    </div>
                ) : null}
            </div>
            <div className={clsx("text-center !mt-4 sm:!mt-12", isPackArticle && "lg:hidden")}>
                <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center w-full gap-2 flex-wrap">
                    <div className="flex justify-center gap-4 w-full sm:hidden">
                        <Link href={previous ?? "#"} className="flex items-center justify-center">
                            <button className={clsx("roundButton small !bg-neutral-300", { "opacity-30 cursor-not-allowed": !previous })}>
                                <LuChevronLeft size={30} color="var(--neutral-800)" />
                            </button>
                        </Link>
                        <Link href={next ?? "#"} className="flex items-center justify-center">
                            <button className={clsx("roundButton small !bg-neutral-300", { "opacity-30 cursor-not-allowed": !next })}>
                                <LuChevronRight size={30} color="var(--neutral-800)" />
                            </button>
                        </Link>
                    </div>
                    {!isPackArticle && <h1 className="display-3 mb-0 flex justify-center w-full lg:w-auto lg:justify-start">{title}</h1>}
                    <div className="flex items-center justify-between w-full lg:w-auto">
                        <div className="lg:hidden">
                            <SommaireModal title={locale === "fr" ? "Sommaire" : "Contents"}>
                                {/* Vidéos du Pack FIDE : nouveau sommaire ; cours et scénarios gardent l'ancien */}
                                {!linkPrefix || linkPrefix === "/fide/videos/" ? (
                                    <LessonSommaire fidePackSommaire={fidePackSommaire} hasPack={hasPack} />
                                ) : (
                                    <CoursesAccordionClient fidePackSommaire={fidePackSommaire} hasPack={hasPack} expandAll={false} linkPrefix={linkPrefix} />
                                )}
                            </SommaireModal>
                        </div>
                        {hasPack && <ManualWatched postId={post._id} progressType={progressType} />}
                    </div>
                </div>
            </div>
            {isPackArticle && !lesson && <VideoOnlyHeader {...header} />}
            {lesson && (
                <FideLessonView
                    key={post._id}
                    {...header}
                    lesson={lesson}
                    illustration={illustration}
                    postId={post._id}
                    canSave={hasPack}
                    initialResults={lessonResults}
                    videoRef={videoRef}
                />
            )}
            <div className="mg-bottom-48px flow-root">
                {illustration && !illustratedSummary && (
                    <Image
                        unoptimized
                        src={illustration}
                        alt=""
                        width={210}
                        height={200}
                        className="float-right ml-4 mb-3 w-[32%] max-w-[210px] aspect-square object-contain sm:ml-8"
                    />
                )}
                {(isPackArticle || illustration) && !body?.length ? null : !!body?.length ? (
                    <>
                        <PortableText value={body} components={RichTextComponents(categories[0] as keyof typeof CATEGORIESCOLORS)} />
                    </>
                ) : (
                    <div className="flex justify-center w-full min-h-96 font-bold text-neutral-400 mt-24">
                        {locale === "fr" ? "Aucun contenu associé à cette vidéo" : "No content associated with this video"}
                    </div>
                )}
                {/* Le cadre ne passe plus sous l'illustration flottante : en dessous sur mobile, à côté dès sm */}
                <div className="clear-both sm:clear-none flow-root">
                    {isPackArticle || lesson ? (
                        <LessonSource lang={locale} categories={categories} />
                    ) : (
                        <OfficialFideSourceNotice categories={categories} />
                    )}
                </div>
            </div>
        </div>
    );
}

export default FidePostContent;

"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Clock3, List, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Post } from "@/app/types/sfn/blog";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import { PackSommaire } from "../../../../components/PackSommaire";

/**
 * Sommaire des pages de leçon du Pack FIDE (colonne de droite et fenêtre « Sommaire » sur mobile) :
 * le même que l'onglet Vidéos du tableau de bord, avec la leçon ouverte mise en avant.
 * Le slug vient de l'adresse, car la colonne est dans la mise en page commune à toutes les leçons.
 */
export function LessonSommaire({ fidePackSommaire, hasPack }: { fidePackSommaire: FidePackSommaire; hasPack: boolean }) {
    const locale = useLocale() as Locale;
    const params = useParams<{ slug?: string }>();
    return (
        <div className="ps-aside">
            <PackSommaire locale={locale} fidePackSommaire={fidePackSommaire} hasPack={hasPack} currentSlug={params?.slug} here />
        </div>
    );
}

type NavigationProps = {
    post: Post;
    previous: string | null;
    next: string | null;
    hasPack: boolean;
    fidePackSommaire: FidePackSommaire;
};

export function LessonNavigation({ post, previous, next, hasPack, fidePackSommaire }: NavigationProps) {
    const fr = useLocale() === "fr";
    const [open, setOpen] = useState(false);
    const contents = fr ? "Sommaire" : "Contents";
    const seconds = Math.round(post.durationSec ?? 0);
    const lessons = hasPack ? fidePackSommaire.packages.flatMap((p) => p.modules.flatMap((m) => m.posts)) : [];
    const position = lessons.findIndex((p) => p._id === post._id);
    const prevLabel = fr ? "Leçon précédente" : "Previous lesson";
    const nextLabel = fr ? "Leçon suivante" : "Next lesson";

    return (
        <nav className="fl-lesson-nav" aria-label={fr ? "Leçons du Pack FIDE" : "FIDE Pack lessons"}>
            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger className="fl-contents flex lg:hidden">
                    <List size={18} /> {contents}
                </Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40" />
                    <Dialog.Content
                        aria-describedby={undefined}
                        className="fixed inset-0 z-[61] m-auto flex w-full max-w-2xl flex-col bg-neutral-100 p-4 sm:h-[85dvh] sm:rounded-2xl sm:border-2 sm:border-neutral-800"
                    >
                        <div className="mb-2 flex items-center justify-between">
                            <Dialog.Title className="m-0 text-xl font-bold">{contents}</Dialog.Title>
                            <Dialog.Close className="grid h-11 w-11 place-items-center rounded-xl p-0 hover:bg-neutral-200" aria-label={fr ? "Fermer" : "Close"}>
                                <X size={22} />
                            </Dialog.Close>
                        </div>
                        <div
                            className="overflow-y-auto"
                            onClick={(event) => {
                                if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
                            }}
                        >
                            <LessonSommaire fidePackSommaire={fidePackSommaire} hasPack={hasPack} />
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
            <b className="hidden lg:block">
                {position >= 0 ? `${fr ? "Leçon" : "Lesson"} ${position + 1} / ${lessons.length}` : "Pack FIDE"}
            </b>
            {!!post.level?.length && <span>{post.level.join(" – ").toUpperCase()}</span>}
            {seconds > 0 && (
                <span className="fl-duration">
                    <Clock3 size={16} aria-hidden />
                    {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
                </span>
            )}
            <div className="fl-adjacent">
                {previous && (
                    <Link href={previous} rel="prev" aria-label={prevLabel} title={prevLabel}>
                        <ArrowLeft size={19} />
                        <span>{fr ? "Précédente" : "Previous"}</span>
                    </Link>
                )}
                {next && (
                    <Link href={next} rel="next" aria-label={nextLabel} title={nextLabel}>
                        <span>{fr ? "Suivante" : "Next"}</span>
                        <ArrowRight size={19} />
                    </Link>
                )}
            </div>
        </nav>
    );
}

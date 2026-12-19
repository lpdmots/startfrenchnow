"use client";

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
export function LessonSommaire({ fidePackSommaire, hasPack, withHeading = false }: { fidePackSommaire: FidePackSommaire; hasPack: boolean; withHeading?: boolean }) {
    const locale = useLocale() as Locale;
    const params = useParams<{ slug?: string }>();
    const fr = locale === "fr";
    const modules = fidePackSommaire.packages.flatMap((p) => p.modules);
    const lessons = modules.reduce((n, m) => n + (hasPack ? m.posts : m.posts.filter((p) => !p.hideFromPackListingWithoutAccess)).length, 0);

    return (
        <div className="ps-aside">
            {withHeading && (
                <p className="ps-heading">
                    <b>{fr ? "Pack FIDE" : "FIDE Pack"}</b>
                    <small>
                        {modules.length} modules · {lessons} {fr ? "leçons" : "lessons"}
                    </small>
                </p>
            )}
            <PackSommaire locale={locale} fidePackSommaire={fidePackSommaire} hasPack={hasPack} currentSlug={params?.slug} here />
        </div>
    );
}

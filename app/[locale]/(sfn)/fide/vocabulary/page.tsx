import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { normalizeLocale } from "@/i18n";
import { requireSessionAndFide } from "@/app/components/auth/requireSession";
import { hasActivePackFide } from "@/app/lib/fideLesson";
import { loadVocab } from "@/app/lib/fideMemory";
import DashboardNav from "../dashboard/components/DashboardNav";
import VocabularyPage from "./components/VocabularyPage";

// « Mon vocabulaire » : révision des mots du Pack FIDE (3 étapes sur 3 jours), entraînement libre, thèmes.
// Réservée aux élèves qui ont le Pack.

export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const locale = normalizeLocale((await props.params).locale);
    return {
        title: locale === "fr" ? "Mon vocabulaire | Pack FIDE" : "My vocabulary | FIDE Pack",
        robots: { index: false },
    };
}

export default async function FideVocabularyPage(props: { params: Promise<{ locale: string }>; searchParams: Promise<{ start?: string }> }) {
    const locale = normalizeLocale((await props.params).locale);
    const startParam = (await props.searchParams)?.start;
    const autoStart = startParam === "today" || startParam === "free" ? startParam : undefined;
    const session = await requireSessionAndFide({ callbackUrl: "/fide/vocabulary", info: "privateLessons" });
    const userId = session?.user?._id ? String(session.user._id) : null;
    if (!userId || !hasActivePackFide(session?.user?.permissions)) redirect("/fide/pack-fide#pack-pricing");

    const { overview } = await loadVocab(userId, locale);

    return (
        <div className="fd-shell">
            <DashboardNav locale={locale} active="vocabulary" />
            <div className="fd-body fd-vocabulary">
            <VocabularyPage overview={overview} locale={locale} autoStart={autoStart} />
            </div>
        </div>
    );
}

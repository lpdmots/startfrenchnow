"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { getMyExamSuggestions } from "@/app/serverActions/sanityReadActions";
import type { Exam } from "@/app/types/fide/exam";
import type { HeroData } from "./dashboardUtils";
import ExpandableCardDemo from "@/app/components/ui/expandable-card-demo-standard";
import { useTranslations } from "next-intl";

export const ExamsSuggestions = ({ hero, hasPack, hasListening }: { hero: HeroData; hasPack: boolean; hasListening: boolean }) => {
    const t = useTranslations("Fide.dashboard.Exams.ExamsSuggestions");
    const { data: session } = useSession();
    const userId = (session as any)?.user?._id as string | undefined;

    // Sans le pack, ne suggérer que les compréhensions orales débloquées
    const listeningOnly = hasListening && !hasPack;

    const lastLevel = hero?.exams?.last?.levels[0]; // A1 | A2 | B1 | undefined

    const [exams, setExams] = React.useState<Exam[]>([]);
    const [loading, setLoading] = React.useState(false);

    React.useEffect(() => {
        let cancelled = false;

        async function run() {
            if (!userId) return;
            setLoading(true);
            try {
                // Les droits (pack, écoute) sont vérifiés côté serveur.
                const suggestions = await getMyExamSuggestions(lastLevel ?? null);
                if (!cancelled) setExams(suggestions);
            } catch (err) {
                console.error("ExamsSuggestions fetch error:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        run();
        return () => {
            cancelled = true;
        };
    }, [userId, lastLevel, listeningOnly]);

    return (
        <div>
            <h4 className="underline decoration-secondary-5 text-xl md:text-3xl mb-8 font-medium">{t("selectedForYou")}</h4>

            {loading && <p>{t("loading")}</p>}

            {!loading && exams.length === 0 && <p>{t("empty")}</p>}

            <div className="w-full">
                <ExpandableCardDemo exams={exams} withStars={true} twoColumns={true} hasPack={hasPack} hasListening={hasListening} />
            </div>
        </div>
    );
};

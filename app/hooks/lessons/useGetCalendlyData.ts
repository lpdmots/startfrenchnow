import { getFormattedData } from "@/app/lib/calendlyUtils";
import { EVENT_TYPES } from "@/app/lib/constantes";
import { getCalendlyData } from "@/app/serverActions/productActions";
import { useSfnStore } from "@/app/stores/sfnStore";
import { CalendlyData, PrivateLesson } from "@/app/types/sfn/lessons";
import { Session } from "next-auth";
import { useSession } from "next-auth/react";
import { useEffect } from "react"; // Ta constante de types de leçons

export const useGetCalendlyData = (eventType: keyof typeof EVENT_TYPES) => {
    const { data: session } = useSession();
    const { privateLessons, setPrivateLesson } = useSfnStore();
    const privateLesson = privateLessons?.find((lesson) => lesson.eventType === eventType);

    // La session arrive souvent après le premier rendu : on relance quand l'élève est connu,
    // sinon les cours achetés et les réservations ne s'affichaient pas au chargement de la page.
    const userId = session?.user?._id;
    useEffect(() => {
        if (!userId) return;
        (async () => {
            const response: CalendlyData = await getCalendlyData(userId, eventType);
            const formattedData: PrivateLesson = getFormattedData(response);
            setPrivateLesson(formattedData);
        })();
    }, [userId, eventType]); // eslint-disable-line

    return { privateLesson };
};

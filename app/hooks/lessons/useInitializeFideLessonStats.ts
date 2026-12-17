"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { getMyFideLessonStats } from "@/app/serverActions/fideLessonActions";
import { useFideLessonStore } from "@/app/stores/fideLessonStore";

// Charge une fois par élève les exercices faits et meilleurs scores des leçons FIDE (sommaire du Pack).
export function useInitializeFideLessonStats(enabled: boolean) {
    const { data: session } = useSession();
    const userId = session?.user?._id ? String(session.user._id) : null;
    const loadedFor = useFideLessonStore((s) => s.loadedFor);
    const setAll = useFideLessonStore((s) => s.setAll);

    useEffect(() => {
        if (!enabled || !userId || loadedFor === userId) return;
        let cancelled = false;
        getMyFideLessonStats()
            .then((stats) => {
                if (!cancelled) setAll(userId, stats);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [enabled, userId, loadedFor, setAll]);

    return useFideLessonStore((s) => s.statsByPost);
}

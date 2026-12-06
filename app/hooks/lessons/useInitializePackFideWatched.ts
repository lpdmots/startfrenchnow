"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { getMyWatchedPackFideVideoIds } from "@/app/serverActions/sanityReadActions";
import { useSfnStore } from "@/app/stores/sfnStore";

export function useInitializePackFideWatched() {
    const { watchedVideos, setWatchedVideos } = useSfnStore((s) => ({
        watchedVideos: s.watchedVideos,
        setWatchedVideos: s.setWatchedVideos,
    }));
    const { data: session } = useSession();
    const userId = session?.user?._id || null;

    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<unknown>(null);

    const fetchLogs = useCallback(async () => {
        if (!userId) return;
        setLoading(true);
        setError(null);
        try {
            const watchedVideos = await getMyWatchedPackFideVideoIds();

            setWatchedVideos(watchedVideos);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (userId) fetchLogs();
    }, [userId, fetchLogs]);

    return {
        loading,
        error,
        watchedVideos,
    };
}

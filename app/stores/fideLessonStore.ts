import { create } from "zustand";
import type { FideLessonStats } from "@/app/types/fide/lesson";

// Exercices faits et meilleur score par leçon (post), pour le sommaire du Pack.
// Rempli depuis le serveur (getMyFideLessonStats) et mis à jour après chaque exercice.
interface FideLessonStore {
    statsByPost: Record<string, FideLessonStats>;
    loadedFor: string | null;
    setAll: (userId: string, stats: Record<string, FideLessonStats>) => void;
    setOne: (postId: string, stats: FideLessonStats) => void;
}

export const useFideLessonStore = create<FideLessonStore>((set) => ({
    statsByPost: {},
    loadedFor: null,
    setAll: (userId, stats) => set({ statsByPost: stats, loadedFor: userId }),
    setOne: (postId, stats) => set((state) => ({ statsByPost: { ...state.statsByPost, [postId]: stats } })),
}));

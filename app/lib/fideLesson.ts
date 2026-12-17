import "server-only";

import { groq } from "next-sanity";
import { client } from "@/app/lib/sanity.client";
import type { Permission } from "@/app/types/sfn/auth";
import type { FideLesson, FideLessonResults, FideLessonStats } from "@/app/types/fide/lesson";

// Lecture du document « Leçon FIDE ». Contenu payant : à n'appeler qu'après le contrôle d'accès
// (élève avec le Pack, ou leçon en aperçu gratuit). La note interne n'est jamais lue.

export const hasActivePackFide = (permissions?: Array<Partial<Permission>> | null) =>
    !!permissions?.some((p) => p?.referenceKey === "pack_fide" && (!p.expiresAt || new Date(p.expiresAt).getTime() > Date.now()));

const LESSON_BY_POST = groq`
  *[_type == "fideLesson" && post._ref == $postId][0]{
    _id,
    isTest,
    chapters[]{ _key, start, title_fr, title_en },
    summary[]{
      ...,
    },
    wordGroups[]{
      _key, title_fr, title_en,
      words[]{ _key, "id": id.current, fr, en, example, audio, audioReadsExample, image, inCards }
    },
    exercises[]{ ... },
    cards
  }
`;

export async function getFideLessonForPost(postId: string): Promise<FideLesson | null> {
    if (!postId) return null;
    return (await client.fetch<FideLesson | null>(LESSON_BY_POST, { postId })) ?? null;
}

const LESSON_LOG = groq`
  *[_type == "user" && _id == $userId][0].learningProgress[type == "pack_fide"][0].lessonLogs[post._ref == $postId][0].exercises[]{ exerciseKey, bestScore }
`;

/** Meilleurs scores de l'élève pour une leçon (clé d'exercice → 0..1). */
export async function getLessonResults(userId: string | null | undefined, postId: string): Promise<FideLessonResults> {
    if (!userId || !postId) return {};
    const rows = (await client.fetch<Array<{ exerciseKey?: string; bestScore?: number }> | null>(LESSON_LOG, { userId, postId })) ?? [];
    const results: FideLessonResults = {};
    for (const row of rows) {
        if (row?.exerciseKey && typeof row.bestScore === "number") results[row.exerciseKey] = row.bestScore;
    }
    return results;
}

/** Résumé pour le sommaire : exercices faits sur le total, et moyenne des meilleurs scores. */
export function computeLessonStats(exerciseKeys: string[], results: FideLessonResults): FideLessonStats {
    const doneScores = exerciseKeys.filter((key) => typeof results[key] === "number").map((key) => results[key]);
    return {
        done: doneScores.length,
        total: exerciseKeys.length,
        best: doneScores.length ? doneScores.reduce((a, b) => a + b, 0) / doneScores.length : null,
    };
}

"use server";

// Suivi des exercices des pages de leçon FIDE, rangé comme la coche « vidéo vue » :
// user.learningProgress[type == "pack_fide"].lessonLogs. Réservé aux élèves qui ont le Pack.

import { getServerSession } from "next-auth";
import { groq } from "next-sanity";
import { v4 as uuidv4 } from "uuid";
import { authOptions } from "@/app/lib/authOptions";
import { computeLessonStats, hasActivePackFide } from "@/app/lib/fideLesson";
import { client } from "@/app/lib/sanity.client";
import { SanityServerClient } from "@/app/lib/sanity.clientServerDev";
import type { LessonExerciseResult, LessonLog } from "@/app/types/sfn/auth";
import type { FideLessonStats } from "@/app/types/fide/lesson";

const PROGRESS_TYPE = "pack_fide";

async function getPackUserId(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    const userId = session?.user?._id ? String(session.user._id) : null;
    if (!userId || !hasActivePackFide(session?.user?.permissions)) return null;
    return userId;
}

const LESSON_EXERCISE_KEYS = groq`*[_type == "fideLesson" && post._ref == $postId][0].exercises[]._key`;

const USER_LESSON_PROGRESS = groq`
  *[_type == "user" && _id == $userId][0]{
    _rev,
    "hasEntry": count(learningProgress[type == $type]) > 0,
    "lessonLogs": learningProgress[type == $type][0].lessonLogs
  }
`;

const isKey = (value: unknown, max = 200): value is string => typeof value === "string" && value.length > 0 && value.length < max;

/**
 * Enregistre le score (0..1) d'un exercice terminé. Garde le meilleur score.
 * Renvoie le résumé de la leçon pour mettre à jour le sommaire.
 */
export async function saveFideLessonExercise(input: { postId: string; exerciseKey: string; score: number }): Promise<{ ok: boolean; stats?: FideLessonStats }> {
    const userId = await getPackUserId();
    if (!userId) return { ok: false };

    const { postId, exerciseKey } = input ?? {};
    if (!isKey(postId) || !isKey(exerciseKey) || typeof input.score !== "number" || !Number.isFinite(input.score)) return { ok: false };
    const score = Math.min(1, Math.max(0, input.score));

    // L'exercice doit exister dans la Leçon FIDE de ce post
    const exerciseKeys = (await client.fetch<string[] | null>(LESSON_EXERCISE_KEYS, { postId })) ?? [];
    if (!exerciseKeys.includes(exerciseKey)) return { ok: false };

    const now = new Date().toISOString();

    // Lire, modifier, écrire avec contrôle de révision (deux exercices finis en même temps ne s'écrasent pas)
    for (let attempt = 0; attempt < 5; attempt++) {
        if (attempt > 0) await new Promise((r) => setTimeout(r, 150 * attempt + Math.random() * 200)); // pas de relecture immédiate
        const user = await SanityServerClient.fetch<{ _rev: string; hasEntry: boolean; lessonLogs?: LessonLog[] | null } | null>(USER_LESSON_PROGRESS, {
            userId,
            type: PROGRESS_TYPE,
        });
        if (!user?._rev) return { ok: false };

        const logs: LessonLog[] = Array.isArray(user.lessonLogs) ? user.lessonLogs.map((log) => ({ ...log, exercises: [...(log.exercises ?? [])] })) : [];
        let log = logs.find((l) => l?.post?._ref === postId);
        if (!log) {
            log = { _key: uuidv4(), post: { _type: "reference", _ref: postId } as LessonLog["post"], exercises: [], updatedAt: now };
            logs.push(log);
        }
        const exercises = log.exercises ?? (log.exercises = []);
        const existing = exercises.find((e) => e.exerciseKey === exerciseKey);
        if (existing) {
            existing.bestScore = Math.max(existing.bestScore ?? 0, score);
            existing.lastScore = score;
            existing.updatedAt = now;
        } else {
            exercises.push({ _key: uuidv4(), exerciseKey, bestScore: score, lastScore: score, updatedAt: now } as LessonExerciseResult);
        }
        log.updatedAt = now;

        const patch = SanityServerClient.patch(userId).ifRevisionId(user._rev);
        const ready = user.hasEntry
            ? patch.set({ [`learningProgress[type == "${PROGRESS_TYPE}"].lessonLogs`]: logs })
            : patch.setIfMissing({ learningProgress: [] }).insert("after", "learningProgress[-1]", [
                  { _key: uuidv4(), type: PROGRESS_TYPE, videoLogs: [], examLogs: [], lessonLogs: logs },
              ]);

        try {
            await ready.commit();
            const results = Object.fromEntries(exercises.map((e) => [e.exerciseKey, e.bestScore]));
            return { ok: true, stats: computeLessonStats(exerciseKeys, results) };
        } catch (error: any) {
            if (error?.statusCode === 409 && attempt < 4) continue; // révision changée entre-temps : on relit
            console.error("saveFideLessonExercise failed", error?.message);
            return { ok: false };
        }
    }
    return { ok: false };
}

const MY_LESSON_STATS = groq`{
  "logs": *[_type == "user" && _id == $userId][0].learningProgress[type == "pack_fide"][0].lessonLogs[]{
    "postId": post._ref,
    "results": exercises[]{ exerciseKey, bestScore }
  },
  "lessons": *[_type == "fideLesson" && defined(post._ref) && count(exercises) > 0]{ "postId": post._ref, "keys": exercises[]._key }
}`;

/** Pour le sommaire : post → exercices faits, total, meilleur score. Vide sans le Pack. */
export async function getMyFideLessonStats(): Promise<Record<string, FideLessonStats>> {
    const userId = await getPackUserId();
    if (!userId) return {};
    const data = await client.fetch<{
        logs?: Array<{ postId?: string; results?: Array<{ exerciseKey?: string; bestScore?: number }> | null }> | null;
        lessons?: Array<{ postId: string; keys?: string[] }> | null;
    }>(MY_LESSON_STATS, { userId });

    const resultsByPost = new Map<string, Record<string, number>>();
    for (const log of data?.logs ?? []) {
        if (!log?.postId) continue;
        const results: Record<string, number> = {};
        for (const r of log.results ?? []) if (r?.exerciseKey && typeof r.bestScore === "number") results[r.exerciseKey] = r.bestScore;
        resultsByPost.set(log.postId, results);
    }

    const stats: Record<string, FideLessonStats> = {};
    for (const lesson of data?.lessons ?? []) {
        stats[lesson.postId] = computeLessonStats(lesson.keys ?? [], resultsByPost.get(lesson.postId) ?? {});
    }
    return stats;
}

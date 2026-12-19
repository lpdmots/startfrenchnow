import "server-only";

import { groq } from "next-sanity";
import { client } from "@/app/lib/sanity.client";
import type { VocabOverview, VocabStats, VocabTheme, VocabWord } from "@/app/types/fide/memory";
import { cleanFormats, emptyWord, isDue, isThemeOn, statusOf, type VocabFormat, type VocabWordState, zurichDay } from "./fideMemoryRules";

// Vocabulaire FIDE : lit les mots à réviser (champ « vocab » des Leçons FIDE), les vidéos vues (videoLogs)
// et les progrès de l'élève (document fideMemory). Contenu payant : à n'appeler que pour un élève qui a le Pack
// (ou pour un admin qui regarde le tableau de bord d'un élève).

export const memoryDocId = (userId: string) => `fideMemory-${userId}`;

const VOCAB_QUERY = groq`{
  "watched": *[_type == "user" && _id == $userId][0].learningProgress[type == "pack_fide"][0].videoLogs[status == "watched"].post._ref,
  "memory": *[_type == "fideMemory" && _id == $memoryId][0]{
    _rev,
    words[]{ id, step, lastDay, excluded },
    themes[]{ post, on },
    formats
  },
  "order": *[_type == "productPackage" && referenceKey == "pack_fide"][0].modules[].posts[]._ref,
  "lessons": *[_type == "fideLesson" && count(vocab) > 0 && defined(post->_id)]{
    "postId": post._ref,
    "slug": post->slug.current,
    "title": post->title,
    "title_en": post->title_en,
    "words": vocab[defined(id) && defined(fr)]{ id, fr, en, audio, image }
  }
}`;

interface VocabRaw {
    watched?: string[] | null;
    memory?: {
        _rev: string;
        words?: Array<Partial<VocabWordState>> | null;
        themes?: Array<{ post?: string; on?: boolean }> | null;
        formats?: string[] | null;
    } | null;
    order?: string[] | null;
    lessons?: Array<{ postId: string; slug?: string; title?: string; title_en?: string; words?: VocabWord[] | null }> | null;
}

/** Ce que l'élève a enregistré (pour les écritures). */
export interface VocabData {
    rev: string | null;
    states: Map<string, VocabWordState>;
    themeChoices: Map<string, boolean>;
    formats: VocabFormat[];
    overview: VocabOverview;
}

export async function loadVocab(userId: string, locale: "fr" | "en" = "fr"): Promise<VocabData> {
    const today = zurichDay();
    const raw = (await client.fetch<VocabRaw>(VOCAB_QUERY, { userId, memoryId: memoryDocId(userId) })) ?? {};

    const states = new Map<string, VocabWordState>();
    for (const w of raw.memory?.words ?? []) {
        if (!w?.id) continue;
        states.set(w.id, { id: w.id, step: Number(w.step) || 0, lastDay: w.lastDay ?? null, excluded: !!w.excluded });
    }
    const themeChoices = new Map<string, boolean>();
    for (const t of raw.memory?.themes ?? []) if (t?.post && typeof t.on === "boolean") themeChoices.set(t.post, t.on);
    const formats = cleanFormats(raw.memory?.formats);

    const watched = new Set((raw.watched ?? []).filter(Boolean));
    const rank = new Map((raw.order ?? []).map((id, i) => [id, i]));
    const themes: VocabTheme[] = (raw.lessons ?? [])
        .filter((l) => l?.postId && l.words?.length)
        .sort((a, b) => (rank.get(a.postId) ?? 999) - (rank.get(b.postId) ?? 999))
        .map((l) => ({
            postId: l.postId,
            slug: l.slug ?? "",
            title: (locale === "en" && l.title_en) || l.title || "",
            words: (l.words ?? []).map((w) => ({ id: w.id, fr: w.fr, en: w.en, audio: w.audio ?? null, image: w.image ?? null })),
            watched: watched.has(l.postId),
            on: isThemeOn(themeChoices.get(l.postId), watched.has(l.postId)),
        }));

    return {
        rev: raw.memory?._rev ?? null,
        states,
        themeChoices,
        formats,
        overview: { today, themes, states: Object.fromEntries(states), formats },
    };
}

/** Mots à faire aujourd'hui (un mot présent dans deux thèmes compte une fois). */
export function dueWordIds(overview: VocabOverview): string[] {
    const ids = new Set<string>();
    for (const t of overview.themes) {
        if (!t.on) continue;
        for (const w of t.words) if (isDue(overview.states[w.id] ?? emptyWord(w.id), overview.today)) ids.add(w.id);
    }
    return Array.from(ids);
}

/** Pour le tableau de bord : mots des thèmes suivis (un mot présent dans deux thèmes compte une fois). */
export function vocabStats(overview: VocabOverview): VocabStats {
    const ids = new Set<string>();
    for (const t of overview.themes) if (t.on) for (const w of t.words) ids.add(w.id);
    const stats: VocabStats = { due: 0, learning: 0, learned: 0, total: 0 };
    for (const id of ids) {
        const s = overview.states[id] ?? emptyWord(id);
        const status = statusOf(s);
        if (status === "excluded") continue;
        stats.total++;
        if (status === "learned") stats.learned++;
        else if (status === "learning") stats.learning++;
        if (isDue(s, overview.today)) stats.due++;
    }
    return stats;
}

export async function getVocabStats(userId: string): Promise<VocabStats> {
    const { overview } = await loadVocab(userId);
    return vocabStats(overview);
}

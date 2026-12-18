"use server";

// Vocabulaire FIDE : enregistre les progrès d'un élève (document fideMemory) : révision du jour, thèmes,
// mots exclus, exercices des jours 1 à 3. Réservé aux élèves qui ont le Pack. Tout est contrôlé contre
// les données du serveur : un mot ne bouge que s'il existe et (pour la révision) s'il est à faire aujourd'hui.

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/authOptions";
import { hasActivePackFide } from "@/app/lib/fideLesson";
import { loadVocab, memoryDocId, type VocabData } from "@/app/lib/fideMemory";
import { applyResult, cleanFormats, emptyWord, isDue, reinclude, type VocabFormat, type VocabWordState } from "@/app/lib/fideMemoryRules";
import { SanityServerClient } from "@/app/lib/sanity.clientServerDev";
import type { VocabOverview } from "@/app/types/fide/memory";

const MAX_RESULTS = 500;

type Result = { ok: boolean; overview?: VocabOverview };

async function getPackUserId(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    const userId = session?.user?._id ? String(session.user._id) : null;
    if (!userId || !hasActivePackFide(session?.user?.permissions)) return null;
    return userId;
}

const toKey = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "_");

/** Lit, modifie, écrit (avec la révision du document), et relit en cas d'écriture concurrente. */
async function mutate(change: (data: VocabData) => boolean): Promise<Result> {
    const userId = await getPackUserId();
    if (!userId) return { ok: false };

    for (let attempt = 0; attempt < 5; attempt++) {
        if (attempt > 0) await new Promise((r) => setTimeout(r, 150 * attempt + Math.random() * 200));
        const data = await loadVocab(userId);
        // Rien à changer (déjà enregistré, par exemple) : on renvoie l'état tel quel
        if (!change(data)) return { ok: true, overview: data.overview };

        const words = Array.from(data.states.values())
            .filter((s) => s.step > 0 || s.lastDay || s.excluded)
            .map((s) => ({ _key: toKey(s.id), _type: "vocabProgress", id: s.id, step: s.step, excluded: s.excluded, ...(s.lastDay ? { lastDay: s.lastDay } : {}) }));
        const themes = Array.from(data.themeChoices.entries()).map(([post, on]) => ({ _key: toKey(post), _type: "vocabTheme", post, on }));
        const fields = { words, themes, formats: data.formats, updatedAt: new Date().toISOString() };

        try {
            if (data.rev) await SanityServerClient.patch(memoryDocId(userId)).ifRevisionId(data.rev).set(fields).commit();
            else await SanityServerClient.create({ _id: memoryDocId(userId), _type: "fideMemory", user: { _type: "reference", _ref: userId, _weak: true }, ...fields });
            return { ok: true, overview: (await loadVocab(userId)).overview };
        } catch (error: any) {
            // Révision changée entre-temps, ou document créé par un autre onglet : on relit
            if (error?.statusCode === 409 && attempt < 4) continue;
            console.error("fideMemory write failed", error?.message);
            return { ok: false };
        }
    }
    return { ok: false };
}

const knownWords = (data: VocabData) => new Set(data.overview.themes.flatMap((t) => t.words.map((w) => w.id)));
const stateOf = (data: VocabData, id: string): VocabWordState => data.states.get(id) ?? emptyWord(id);

/** Fin de la révision du jour : un résultat par mot. */
export async function saveVocabSession(input: { results: Array<{ id: string; ok: boolean }> }): Promise<Result> {
    const results = (Array.isArray(input?.results) ? input.results : [])
        .slice(0, MAX_RESULTS)
        .filter((r) => typeof r?.id === "string" && r.id.length < 120 && typeof r.ok === "boolean");
    if (!results.length) return { ok: false };
    return mutate((data) => {
        const onWords = new Set(data.overview.themes.filter((t) => t.on).flatMap((t) => t.words.map((w) => w.id)));
        let changed = false;
        for (const r of results) {
            const s = stateOf(data, r.id);
            if (!onWords.has(r.id) || !isDue(s, data.overview.today)) continue;
            data.states.set(r.id, applyResult(s, r.ok, data.overview.today));
            changed = true;
        }
        return changed;
    });
}

/** Ajouter ou retirer un thème de la révision. Les progrès des mots sont gardés. */
export async function setVocabTheme(input: { postId: string; on: boolean }): Promise<Result> {
    if (typeof input?.postId !== "string" || typeof input.on !== "boolean") return { ok: false };
    return mutate((data) => {
        const theme = data.overview.themes.find((t) => t.postId === input.postId);
        if (!theme || theme.on === input.on) return false;
        // On ne garde que les choix qui diffèrent du réglage par défaut (vidéo vue = dans la révision)
        if (input.on === theme.watched) data.themeChoices.delete(input.postId);
        else data.themeChoices.set(input.postId, input.on);
        return true;
    });
}

/** « Exclure des révisions » (excluded = true) ou « Remettre en révision » (false). */
export async function setVocabExcluded(input: { id: string; excluded: boolean }): Promise<Result> {
    if (typeof input?.id !== "string" || typeof input.excluded !== "boolean") return { ok: false };
    return mutate((data) => {
        if (!knownWords(data).has(input.id)) return false;
        const s = stateOf(data, input.id);
        if (input.excluded) {
            if (s.excluded) return false;
            data.states.set(input.id, { ...s, excluded: true });
        } else {
            data.states.set(input.id, reinclude(s));
        }
        return true;
    });
}

/** Exercice des jours 1, 2 et 3. */
export async function setVocabFormats(input: { formats: VocabFormat[] }): Promise<Result> {
    const formats = cleanFormats(input?.formats);
    return mutate((data) => {
        if (formats.join() === data.formats.join()) return false;
        data.formats = formats;
        return true;
    });
}

"use server";

// Lectures Sanity autrefois faites depuis le navigateur. Le dataset est privé :
// seul le serveur, avec son jeton, peut lire. Les données d'un utilisateur ne
// sont renvoyées qu'à cet utilisateur, identifié par sa session.

import { getServerSession } from "next-auth";
import { groq } from "next-sanity";
import { authOptions } from "@/app/lib/authOptions";
import { hasFideListening, toClientExam } from "@/app/lib/fideAccess";
import { client } from "@/app/lib/sanity.client";
import type { Exam } from "@/app/types/fide/exam";
import type { Progress, VideoLog } from "@/app/types/sfn/auth";
import type { Theme, ThemeWithVocab, VocabItem } from "@/app/types/sfn/blog";
import type { ProductFetch } from "@/app/types/sfn/stripe";

const MAX_IDS = 500;

const toIdList = (ids: unknown): string[] =>
    Array.isArray(ids)
        ? ids
              .filter((id): id is string => typeof id === "string" && id.length > 0 && id.length < 200)
              .slice(0, MAX_IDS)
        : [];

async function getSessionUser() {
    const session = await getServerSession(authOptions);
    const userId = session?.user?._id ? String(session.user._id) : null;
    return { session, userId };
}

const isActive = (expiresAt?: string | null) => !expiresAt || new Date(expiresAt).getTime() > Date.now();

// --- Produits (informations publiques de prix) ---

const PRODUCT_BY_SLUG = groq`*[_type == "product" && slug.current == $slug][0]`;

export async function getProductBySlug(slug: string): Promise<ProductFetch | null> {
    if (typeof slug !== "string" || !slug || slug.length > 200) return null;
    return client.fetch<ProductFetch | null>(PRODUCT_BY_SLUG, { slug });
}

const PRODUCTS_BY_REFERENCE_KEY = groq`*[_type == "product" && referenceKey == $referenceKey] | order(maxQuantity desc, _updatedAt desc)`;

export async function getFidePreparationClassProducts(): Promise<ProductFetch[]> {
    return (await client.fetch<ProductFetch[]>(PRODUCTS_BY_REFERENCE_KEY, { referenceKey: "Fide Preparation Class" })) ?? [];
}

// --- Exercices (contenu public) ---

const THEMES_BY_IDS = groq`*[_type == "theme" && _id in $themeIds]`;

export async function getThemesByIds(themeIds: string[]): Promise<Theme[]> {
    const ids = toIdList(themeIds);
    if (!ids.length) return [];
    return (await client.fetch<Theme[]>(THEMES_BY_IDS, { themeIds: ids })) ?? [];
}

const VOCAB_ITEMS_BY_IDS = groq`*[_type == "vocabItem" && _id in $vocabItemsRefs]`;

export async function getVocabItemsByIds(vocabItemsRefs: string[]): Promise<VocabItem[]> {
    const ids = toIdList(vocabItemsRefs);
    if (!ids.length) return [];
    return (await client.fetch<VocabItem[]>(VOCAB_ITEMS_BY_IDS, { vocabItemsRefs: ids })) ?? [];
}

const THEMES_WITH_VOCAB_ITEMS = groq`
        *[_type == "theme" && _id in $refs]
        {
            ...,
            vocabItems[]->,
        }
    `;

export async function getThemesWithVocabItems(refs: string[]): Promise<ThemeWithVocab[]> {
    const ids = toIdList(refs);
    if (!ids.length) return [];
    return (await client.fetch<ThemeWithVocab[]>(THEMES_WITH_VOCAB_ITEMS, { refs: ids })) ?? [];
}

// --- Progression de l'utilisateur connecté ---

const PACK_FIDE_VIDEO_LOGS = groq`
*[_type == "user" && _id == $userId][0]{
  learningProgress[]{
    type,
    videoLogs[]{
      status,
      post
    }
  }
}`;

export async function getMyWatchedPackFideVideoIds(): Promise<string[]> {
    const { userId } = await getSessionUser();
    if (!userId) return [];
    const data = await client.fetch<{ learningProgress?: Array<{ type?: string; videoLogs?: VideoLog[] }> } | null>(PACK_FIDE_VIDEO_LOGS, { userId });
    const logs = data?.learningProgress?.find((progress) => progress?.type === "pack_fide")?.videoLogs || [];
    return logs.filter((log) => log?.status === "watched" && log.post?._ref).map((log) => log.post._ref);
}

const UDEMY_BEGINNER_PROGRESS = groq`
  *[_type == "user" && _id == $userId][0].learningProgress[type == "udemy_course_beginner"][0]{
    _key,
    type,
    videoLogs,
  }
`;

export async function getMyUdemyBeginnerProgress(): Promise<Progress | null> {
    const { userId } = await getSessionUser();
    if (!userId) return null;
    return client.fetch<Progress | null>(UDEMY_BEGINNER_PROGRESS, { userId });
}

// --- Suggestions d'examens du dashboard FIDE ---

const USER_DONE_EXAMS_IDS = groq`
  *[_type=="user" && _id==$userId][0]
    .learningProgress[type=="pack_fide"][0]
    .examLogs[].exam._ref
`;

const EXAMS_BY_LEVEL_NOT_IN = groq`
  *[
    _type == "fideExam" &&
    $level in coalesce(levels, []) &&
    !(_id in $done) && (!$listeningOnly || competence == "Comprendre")
  ][0...$limit]{
    ...
  }
`;

const EXAMS_OTHER_LEVELS_NOT_IN = groq`
  *[_type=="fideExam" && (!defined($level) || level!=$level) && !(_id in $done) && (!$listeningOnly || competence == "Comprendre")][0...$limit]{
    ...
  }
`;

const SUGGESTION_LEVELS = new Set(["A1", "A2", "B1"]);

export async function getMyExamSuggestions(lastLevel?: string | null): Promise<Exam[]> {
    const { session, userId } = await getSessionUser();
    if (!userId) return [];

    // Les droits viennent de la session, jamais du navigateur. Sans le pack,
    // un élève « écoute » ne se voit proposer que les compréhensions orales ;
    // les autres voient les suggestions verrouillées, comme avant.
    const permissions = session?.user?.permissions || [];
    const hasPack = permissions.some((permission) => permission?.referenceKey === "pack_fide" && isActive(permission?.expiresAt));
    const hasListening = hasFideListening(permissions);
    const listeningOnly = hasListening && !hasPack;

    const level = typeof lastLevel === "string" && SUGGESTION_LEVELS.has(lastLevel) ? lastLevel : null;
    const limit = 3;
    const done: string[] = (await client.fetch<string[] | null>(USER_DONE_EXAMS_IDS, { userId })) ?? [];

    let sameLevel: Exam[] = [];
    if (level) {
        sameLevel = (await client.fetch<Exam[]>(EXAMS_BY_LEVEL_NOT_IN, { level, done, limit, listeningOnly })) ?? [];
    }

    const remain = Math.max(0, limit - sameLevel.length);
    let others: Exam[] = [];
    if (remain > 0) {
        others = (await client.fetch<Exam[]>(EXAMS_OTHER_LEVELS_NOT_IN, { level, done, limit: remain, listeningOnly })) ?? [];
    }

    return [...sameLevel, ...others].map((exam) => toClientExam(exam, { hasPack, hasListening }));
}

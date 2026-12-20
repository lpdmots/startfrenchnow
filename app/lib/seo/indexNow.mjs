// IndexNow : prévient Bing (et les autres moteurs IndexNow) dès qu'une page publique change.
// La clé est publique par nature : elle est servie à la racine du site dans public/<clé>.txt.
// Les règles « page publique » reprennent celles des pages et du plan du site (app/sitemap.ts).

export const INDEXNOW_KEY = "indexnow-3020f07cb1ebc8d5b407713cb0e79395";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const DEFAULT_SITE_URL = "https://startfrenchnow.ch";
const BLOG_CATEGORIES = ["tips", "vocabulary", "grammar", "culture", "expressions", "fide"];
const COURSE_BASES = {
    udemy_course_beginner: "/courses/beginners",
    udemy_course_intermediate: "/courses/intermediates",
    udemy_course_dialogs: "/courses/dialogues",
};
const PACKAGE_BASES = {
    pack_fide: "/fide/videos",
    pack_fide_scenarios: "/fide/scenarios",
};
const MAX_URLS_PER_REQUEST = 10000;

export function normalizeSiteUrl(siteUrl = DEFAULT_SITE_URL) {
    return String(siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

function withLocales(path) {
    return [path, `/fr${path}`];
}

/**
 * Chemins publics (EN puis FR) d'un document « post » de Sanity.
 * - Article de blog : catégorie de blog, isReady et date de publication passée.
 * - Leçon de cours ou du Pack FIDE : seulement en accès libre (isPreview).
 * `packages` : referenceKey des productPackage qui référencent le post.
 */
export function getPublicPathsForPost(post, now = new Date()) {
    const slug = typeof post?.slug === "string" ? post.slug : post?.slug?.current;
    if (!slug) return [];

    const categories = Array.isArray(post.categories) ? post.categories : [];
    const packages = Array.isArray(post.packages) ? post.packages : [];
    const paths = [];

    const publishedAt = Date.parse(post.publishedAt);
    const isPublished = Number.isFinite(publishedAt) && publishedAt < now.getTime();
    if (categories.some((category) => BLOG_CATEGORIES.includes(category)) && post.isReady === true && isPublished) {
        paths.push(...withLocales(`/blog/post/${slug}`));
    }

    if (post.isPreview === true) {
        for (const [category, base] of Object.entries(COURSE_BASES)) {
            if (categories.includes(category)) paths.push(...withLocales(`${base}/${slug}`));
        }
        for (const [referenceKey, base] of Object.entries(PACKAGE_BASES)) {
            if (packages.includes(referenceKey)) paths.push(...withLocales(`${base}/${slug}`));
        }
    }

    return [...new Set(paths)];
}

/**
 * Chemins à signaler pour un post supprimé ou retiré : son ancienne adresse d'article,
 * pour que les moteurs repassent et constatent la disparition.
 */
export function getRemovedPathsForPost({ slug, categories } = {}) {
    if (!slug || !Array.isArray(categories)) return [];
    if (!categories.some((category) => BLOG_CATEGORIES.includes(category))) return [];
    return withLocales(`/blog/post/${slug}`);
}

export function buildIndexNowPayloads(urls, siteUrl = DEFAULT_SITE_URL, key = INDEXNOW_KEY) {
    const site = normalizeSiteUrl(siteUrl);
    const host = new URL(site).host;
    const urlList = [...new Set(urls)].filter((url) => {
        try {
            return new URL(url).host === host;
        } catch {
            return false;
        }
    });

    const payloads = [];
    for (let i = 0; i < urlList.length; i += MAX_URLS_PER_REQUEST) {
        payloads.push({
            host,
            key,
            keyLocation: `${site}/${key}.txt`,
            urlList: urlList.slice(i, i + MAX_URLS_PER_REQUEST),
        });
    }
    return payloads;
}

/** Envoie les adresses à IndexNow. Ne lève jamais d'erreur : renvoie le statut de chaque envoi. */
export async function submitToIndexNow(urls, { siteUrl = DEFAULT_SITE_URL, fetchImpl = fetch, timeoutMs = 10000 } = {}) {
    const results = [];
    for (const payload of buildIndexNowPayloads(urls, siteUrl)) {
        try {
            const response = await fetchImpl(INDEXNOW_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json; charset=utf-8" },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(timeoutMs),
            });
            results.push({ count: payload.urlList.length, status: response.status, ok: response.ok });
        } catch (error) {
            results.push({ count: payload.urlList.length, status: null, ok: false, error: String(error?.message || error) });
        }
    }
    return results;
}

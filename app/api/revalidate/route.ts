import { revalidatePath } from "next/cache";
import { after, NextRequest, NextResponse } from "next/server";
import { BLOGCATEGORIES } from "@/app/lib/constantes";
import { client } from "@/app/lib/sanity.client";
import { getPublicPathsForPost, getRemovedPathsForPost, submitToIndexNow } from "@/app/lib/seo/indexNow.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type SanityWebhookPayload = {
    _id?: string;
    _type?: string;
    _dataset?: string;
    dataset?: string;
    slug?: string | { current?: string };
    categories?: string[];
    document?: {
        _id?: string;
        _type?: string;
        _dataset?: string;
        dataset?: string;
        slug?: string | { current?: string };
        categories?: string[];
    };
};

function getSecret(request: NextRequest) {
    return request.nextUrl.searchParams.get("secret") || request.headers.get("x-webhook-secret");
}

function getDataset(request: NextRequest, payload: SanityWebhookPayload): string | undefined {
    return (
        request.nextUrl.searchParams.get("dataset") ||
        request.headers.get("sanity-dataset") ||
        request.headers.get("x-sanity-dataset") ||
        payload._dataset ||
        payload.dataset ||
        payload.document?._dataset ||
        payload.document?.dataset
    )?.trim();
}

function getSlug(payload: SanityWebhookPayload): string | undefined {
    const value = payload.slug ?? payload.document?.slug;
    if (!value) return undefined;
    if (typeof value === "string") return value;
    if (typeof value.current === "string") return value.current;
    return undefined;
}

function getCategories(payload: SanityWebhookPayload): string[] {
    const fromPayload = payload.categories;
    if (Array.isArray(fromPayload)) return fromPayload;
    const fromDocument = payload.document?.categories;
    if (Array.isArray(fromDocument)) return fromDocument;
    return [];
}

function isBlogPayload(payload: SanityWebhookPayload) {
    const type = payload._type ?? payload.document?._type;
    return type === "post" || type === "blogPost";
}

function addPath(paths: Set<string>, path: string, options?: { withFr?: boolean }) {
    const withFr = options?.withFr ?? true;
    paths.add(path);
    // Keep locale-prefixed internal paths too because cache keys can be /en/... or /fr/... in production.
    if (path === "/") {
        paths.add("/en");
        if (withFr) paths.add("/fr");
        return;
    }

    if (path.startsWith("/en") || path.startsWith("/fr")) return;
    paths.add(`/en${path}`);
    if (withFr) paths.add(`/fr${path}`);
}

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || "https://startfrenchnow.ch").replace(/\/$/, "");

// IndexNow : prévient Bing & co. qu'une page publique a changé (ou a disparu).
// Seulement depuis la production, pour que les Previews (base de test) n'envoient rien.
async function notifyIndexNow(payload: SanityWebhookPayload) {
    if (process.env.VERCEL_ENV !== "production") return;

    const id = (payload._id ?? payload.document?._id)?.replace(/^drafts\./, "");
    const type = payload._type ?? payload.document?._type;
    if (type && type !== "post") return;

    let paths: string[] = [];
    const post = id
        ? await client.fetch(
              `*[_id == $id][0]{
                  "slug": slug.current, categories, isReady, publishedAt, isPreview,
                  "packages": *[_type == "productPackage" && references(^._id)].referenceKey
              }`,
              { id },
          )
        : null;

    if (post) {
        paths = getPublicPathsForPost(post);
    } else {
        // Post supprimé : on signale son ancienne adresse pour que les moteurs constatent la disparition.
        paths = getRemovedPathsForPost({ slug: getSlug(payload), categories: getCategories(payload) });
    }
    if (!paths.length) return;

    const results = await submitToIndexNow(paths.map((path) => `${SITE}${path}`), { siteUrl: SITE });
    console.info("[indexnow]", JSON.stringify({ id, paths, results }));
}

export async function POST(request: NextRequest) {
    const configuredSecret = process.env.SANITY_REVALIDATE_SECRET;
    const expectedDataset = process.env.SANITY_REVALIDATE_DATASET || "startfrenchnow";
    if (!configuredSecret) {
        return NextResponse.json({ ok: false, message: "SANITY_REVALIDATE_SECRET is missing" }, { status: 500 });
    }

    const receivedSecret = getSecret(request);
    if (!receivedSecret || receivedSecret !== configuredSecret) {
        return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    let payload: SanityWebhookPayload = {};
    try {
        payload = (await request.json()) as SanityWebhookPayload;
    } catch {
        // Some sanity webhook setups may send an empty body for ping checks.
    }

    const receivedDataset = getDataset(request, payload);
    if (receivedDataset !== expectedDataset) {
        return NextResponse.json(
            {
                ok: false,
                message: "Invalid dataset",
                expectedDataset,
                receivedDataset: receivedDataset ?? null,
            },
            { status: 400 }
        );
    }

    const paths = new Set<string>();

    // Always refresh main listing and sitemap.
    addPath(paths, "/blog");
    addPath(paths, "/sitemap.xml", { withFr: false });

    const slug = getSlug(payload);
    const categories = getCategories(payload).filter((category) => BLOGCATEGORIES.includes(category));

    // For explicit blog changes, invalidate known blog-category pages.
    if (isBlogPayload(payload)) {
        const cats = categories.length ? categories : BLOGCATEGORIES;
        for (const category of cats) {
            if (category === "fide") continue;
            addPath(paths, `/blog/category/${category}`);
        }

        if (slug) {
            addPath(paths, `/blog/post/${slug}`);
        }
    } else {
        // Defensive fallback when payload type isn't explicit.
        if (slug) {
            addPath(paths, `/blog/post/${slug}`);
        }
        for (const category of categories) {
            if (category === "fide") continue;
            addPath(paths, `/blog/category/${category}`);
        }
    }

    for (const path of paths) {
        revalidatePath(path);
    }

    const patterns: string[] = [];
    if (isBlogPayload(payload)) {
        // Defensive invalidation for slug/category changes when webhook payload is incomplete.
        revalidatePath("/[locale]/blog/post/[slug]", "page");
        revalidatePath("/[locale]/blog/category/[slug]", "page");
        patterns.push("/[locale]/blog/post/[slug]", "/[locale]/blog/category/[slug]");

        revalidatePath("/en/blog/post/[slug]", "page");
        revalidatePath("/en/blog/category/[slug]", "page");
        patterns.push("/en/blog/post/[slug]", "/en/blog/category/[slug]");

        revalidatePath("/blog/post/[slug]", "page");
        revalidatePath("/fr/blog/post/[slug]", "page");
        revalidatePath("/blog/category/[slug]", "page");
        revalidatePath("/fr/blog/category/[slug]", "page");
        patterns.push("/blog/post/[slug]", "/fr/blog/post/[slug]", "/blog/category/[slug]", "/fr/blog/category/[slug]");
    }

    // Après la réponse, pour ne pas ralentir le webhook ; une erreur ici ne doit rien casser.
    after(() => notifyIndexNow(payload).catch((error) => console.error("[indexnow]", error)));

    return NextResponse.json({
        ok: true,
        revalidated: Array.from(paths).sort(),
        revalidatedPatterns: patterns,
        received: {
            _id: payload._id ?? payload.document?._id ?? null,
            _type: payload._type ?? payload.document?._type ?? null,
            dataset: receivedDataset ?? null,
            slug: slug ?? null,
            categories,
        },
    });
}

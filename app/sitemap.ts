// app/sitemap.ts
import type { MetadataRoute } from "next";
import { client } from "@/app/lib/sanity.client";
import { BLOGCATEGORIES } from "@/app/lib/constantes";

export const revalidate = 3600;

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || "https://startfrenchnow.ch").replace(/\/$/, "");

function abs(path: string) {
    return `${SITE}${path.startsWith("/") ? "" : "/"}${path}`;
}

function withLocales(path: string) {
    // EN (default) = /..., FR = /fr/...
    const en = path === "/" ? "/" : path;
    const fr = path === "/" ? "/fr" : `/fr${path}`;
    return [en, fr];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // 1) Pages “publiques” stables
    const staticPaths = [
        "/", // home
        "/fide",
        "/fide/mock-exams",
        "/fide/private-courses",
        "/fide/pack-fide",
        "/fide/exams",
        "/fide/videos",
        "/blog",
        "/stories",
        "/contact",
        "/about",
        "/courses/beginners",
        "/courses/intermediates",
        "/courses/dialogues",
        "/courses/past-tenses",
        "/exercises",
        "/test-your-level",
        "/videos",
        "/mentions-legales",
        "/politique-de-confidentialite",
    ];

    const entries: MetadataRoute.Sitemap = [];

    for (const p of staticPaths) {
        for (const loc of withLocales(p)) {
            entries.push({
                url: abs(loc),
            });
        }
    }

    // 2) /blog/category/[slug] depuis BLOGCATEGORIES (sans fetch)
    // La catégorie FIDE utilise le hub dédié /fide et n'a pas de route de catégorie.
    for (const cat of BLOGCATEGORIES.filter((category) => category !== "fide")) {
        const path = `/blog/category/${cat}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
            });
        }
    }

    // 3) /blog/post/[slug]
    // Tous les articles publiés appartenant à une catégorie de blog, y compris FIDE.
    // Mêmes conditions que la page article (isReady + date de publication passée) : sinon 404.
    const blogPosts: { slug: string; updatedAt: string }[] = await client.fetch(
        `*[
        _type == "post"
        && defined(slug.current)
        && !(_id in path("drafts.**"))
        && isReady == true
        && dateTime(publishedAt) < dateTime(now())
        && count(categories[@ in $blogCats]) > 0
      ]{
        "slug": slug.current,
        "updatedAt": coalesce(_updatedAt, _createdAt)
      }`,
        { blogCats: BLOGCATEGORIES },
    );

    for (const p of blogPosts) {
        const path = `/blog/post/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    // 4) Leçons des cours : seules les leçons en accès libre (isPreview).
    // Les leçons payantes redirigent les visiteurs non connectés vers la page du cours,
    // elles n'ont donc rien à faire dans le plan du site.
    // /courses/beginners/[slug] : catégorie "udemy_course_beginner"
    const beginnerPosts: { slug: string; updatedAt: string }[] = await client.fetch(
        `*[
        _type == "post"
        && defined(slug.current)
        && !(_id in path("drafts.**"))
        && "udemy_course_beginner" in categories
        && isPreview == true
      ]{
        "slug": slug.current,
        "updatedAt": coalesce(_updatedAt, _createdAt)
      }`,
    );

    for (const p of beginnerPosts) {
        const path = `/courses/beginners/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    // 4.b) /courses/intermediates/[slug] : catégorie "udemy_course_intermediate"
    const intermediatePosts: { slug: string; updatedAt: string }[] = await client.fetch(
        `*[
        _type == "post"
        && defined(slug.current)
        && !(_id in path("drafts.**"))
        && "udemy_course_intermediate" in categories
        && isPreview == true
      ]{
        "slug": slug.current,
        "updatedAt": coalesce(_updatedAt, _createdAt)
      }`,
    );

    for (const p of intermediatePosts) {
        const path = `/courses/intermediates/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    // 4.c) /courses/dialogues/[slug] : catégorie "udemy_course_dialogs"
    const dialoguesPosts: { slug: string; updatedAt: string }[] = await client.fetch(
        `*[
        _type == "post"
        && defined(slug.current)
        && !(_id in path("drafts.**"))
        && "udemy_course_dialogs" in categories
        && isPreview == true
      ]{
        "slug": slug.current,
        "updatedAt": coalesce(_updatedAt, _createdAt)
      }`,
    );

    for (const p of dialoguesPosts) {
        const path = `/courses/dialogues/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    // 5) /fide/scenarios/[slug] et /fide/videos/[slug] depuis les productPackage
    async function getPackagePostSlugs(referenceKey: string, options?: { onlyPreview?: boolean }): Promise<{ slug: string; updatedAt: string }[]> {
        const pkg: {
            modules?: {
                posts?: { slug?: string; updatedAt?: string; _id?: string; isPreview?: boolean }[];
            }[];
        } | null = await client.fetch(
            `*[_type == "productPackage" && referenceKey == $referenceKey][0]{
          modules[]{
            "posts": posts[]->{
              "slug": slug.current,
              "updatedAt": coalesce(_updatedAt, _createdAt),
              "_id": _id,
              "isPreview": coalesce(isPreview, false)
            }
          }
        }`,
            { referenceKey },
        );

        // dédoublonnage + date la plus récente
        const bestBySlug = new Map<string, string>();

        for (const m of pkg?.modules ?? []) {
            for (const p of m.posts ?? []) {
                if (!p?.slug) continue;
                if (p._id?.startsWith("drafts.")) continue;
                if (options?.onlyPreview && !p.isPreview) continue;
                const updatedAt = p.updatedAt || new Date().toISOString();

                const prev = bestBySlug.get(p.slug);
                if (!prev || new Date(updatedAt).getTime() > new Date(prev).getTime()) {
                    bestBySlug.set(p.slug, updatedAt);
                }
            }
        }

        return Array.from(bestBySlug.entries()).map(([slug, updatedAt]) => ({ slug, updatedAt }));
    }

    // /fide/scenarios/[slug]
    const scenarioPosts = await getPackagePostSlugs("pack_fide_scenarios", { onlyPreview: true });
    for (const p of scenarioPosts) {
        const path = `/fide/scenarios/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    // /fide/videos/[slug]
    const videoPosts = await getPackagePostSlugs("pack_fide", { onlyPreview: true });
    for (const p of videoPosts) {
        const path = `/fide/videos/${p.slug}`;
        for (const loc of withLocales(path)) {
            entries.push({
                url: abs(loc),
                lastModified: new Date(p.updatedAt),
            });
        }
    }

    const uniqueEntries = new Map<string, MetadataRoute.Sitemap[number]>();

    for (const entry of entries) {
        const existing = uniqueEntries.get(entry.url);
        if (!existing) {
            uniqueEntries.set(entry.url, entry);
            continue;
        }

        const existingTimestamp = existing.lastModified ? new Date(existing.lastModified).getTime() : 0;
        const candidateTimestamp = entry.lastModified ? new Date(entry.lastModified).getTime() : 0;
        if (candidateTimestamp > existingTimestamp) {
            uniqueEntries.set(entry.url, entry);
        }
    }

    return [...uniqueEntries.values()];
}

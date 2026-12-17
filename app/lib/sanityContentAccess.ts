import "server-only";

import { getServerSession } from "next-auth";
import { groq } from "next-sanity";
import { authOptions } from "@/app/lib/authOptions";
import { client } from "@/app/lib/sanity.client";

// Qui peut lire un exercice, un thème de cartes ou un mot du vocabulaire du blog ?
// Ces documents sont posés dans le texte d'un post. On regarde les posts publiés qui les utilisent :
// - un post hors de tout produit (article du blog) ou en aperçu gratuit → lecture libre ;
// - un post d'un produit (Pack FIDE, cours) → il faut l'accès à ce produit, vérifié dans la session ;
// - aucun post ne l'utilise → refusé (aucune page ne l'affiche).

// Clé du produit → droits qui l'ouvrent (les scénarios sont compris dans le Pack FIDE).
const ACCESS_KEYS_BY_PACKAGE: Record<string, string[]> = {
    pack_fide: ["pack_fide"],
    pack_fide_scenarios: ["pack_fide"],
};

const MAX_IDS = 200;

const toIdList = (ids: unknown): string[] =>
    Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length < 200 && !id.startsWith("drafts.")).slice(0, MAX_IDS) : [];

const USAGE_QUERY = groq`
  *[_id in $ids]{
    _id,
    "posts": *[_type == "post" && references(^._id)]{
      isPreview,
      "packages": *[_type == "productPackage" && references(^._id)].referenceKey
    }
  }
`;

type Usage = { _id: string; posts?: Array<{ isPreview?: boolean | null; packages?: string[] | null }> };

async function getActivePermissionKeys(): Promise<Set<string>> {
    const session = await getServerSession(authOptions);
    const now = Date.now();
    const keys = (session?.user?.permissions || [])
        .filter((p) => !!p?.referenceKey && (!p.expiresAt || new Date(p.expiresAt).getTime() > now))
        .map((p) => p.referenceKey as string);
    return new Set(keys);
}

/** Renvoie, parmi les identifiants demandés, ceux que le visiteur a le droit de lire. */
export async function filterReadableContentIds(rawIds: unknown): Promise<string[]> {
    const ids = toIdList(rawIds);
    if (!ids.length) return [];

    const usages = (await client.fetch<Usage[]>(USAGE_QUERY, { ids })) ?? [];
    let permissions: Set<string> | null = null;
    const readable: string[] = [];

    for (const usage of usages) {
        const posts = usage.posts ?? [];
        if (posts.some((post) => post.isPreview || !post.packages?.length)) {
            readable.push(usage._id);
            continue;
        }
        const neededPackages = Array.from(new Set(posts.flatMap((post) => post.packages ?? [])));
        if (!neededPackages.length) continue; // utilisé nulle part
        permissions ??= await getActivePermissionKeys();
        const granted = neededPackages.some((pkg) => (ACCESS_KEYS_BY_PACKAGE[pkg] ?? [pkg]).some((key) => permissions!.has(key)));
        if (granted) readable.push(usage._id);
    }

    return readable;
}

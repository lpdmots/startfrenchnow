"use server";

// Parcours « vidéo gratuite » (/my-free-video). Remplace l'ancienne route
// /api/subscribers/[param], qui laissait lire et modifier n'importe quel
// abonné MailerLite. Seul le strict nécessaire est renvoyé au navigateur.

const MAILERLITE_API = "https://connect.mailerlite.com/api/subscribers";
const FREE_VIDEO_SLUGS = ["mon-premier-cours-pour-debutants", "cours-pour-les-low-intermediaires"] as const;
type FreeVideoSlug = (typeof FREE_VIDEO_SLUGS)[number];

type MailerLiteSubscriber = {
    id: string;
    status?: string;
    fields?: { video?: string | null };
    groups?: Array<{ id: string }>;
};

const isFreeVideoSlug = (slug: unknown): slug is FreeVideoSlug => typeof slug === "string" && (FREE_VIDEO_SLUGS as readonly string[]).includes(slug);

async function fetchSubscriber(idOrEmail: string): Promise<MailerLiteSubscriber | null> {
    const key = String(idOrEmail || "").trim();
    if (!key || key.length > 254 || key.includes("/")) return null;

    const response = await fetch(`${MAILERLITE_API}/${encodeURIComponent(key)}`, {
        headers: {
            Authorization: `Bearer ${process.env.MAILERLITE_API_ACCESS_TOKEN}`,
            Accept: "application/json",
        },
        cache: "no-store",
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`MailerLite ${response.status}`);
    const json = await response.json();
    return json?.data?.id ? (json.data as MailerLiteSubscriber) : null;
}

export type FreeVideoLookup = { status: "unknown" } | { status: "hasVideo"; subscriberId: string; slug: string } | { status: "choose"; subscriberId: string };

export async function findFreeVideoSubscriber(email: string): Promise<FreeVideoLookup> {
    const normalized = String(email || "").trim().toLowerCase();
    if (!normalized.includes("@")) return { status: "unknown" };

    const subscriber = await fetchSubscriber(normalized);
    if (!subscriber) return { status: "unknown" };
    if (subscriber.fields?.video) return { status: "hasVideo", subscriberId: subscriber.id, slug: subscriber.fields.video };
    return { status: "choose", subscriberId: subscriber.id };
}

export async function chooseFreeVideo(subscriberId: string, slug: string): Promise<{ slug: string }> {
    if (!isFreeVideoSlug(slug)) throw new Error("Invalid video");

    const subscriber = await fetchSubscriber(subscriberId);
    if (!subscriber) throw new Error("Unknown subscriber");

    // Une vidéo déjà choisie n'est pas remplacée.
    if (subscriber.fields?.video) return { slug: subscriber.fields.video };

    const response = await fetch(`${MAILERLITE_API}/${encodeURIComponent(subscriber.id)}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${process.env.MAILERLITE_API_ACCESS_TOKEN}`,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        // Les groupes actuels sont renvoyés tels quels pour ne pas en retirer.
        body: JSON.stringify({ fields: { video: slug }, groups: (subscriber.groups || []).map((group) => group.id) }),
        cache: "no-store",
    });
    if (!response.ok) throw new Error(`MailerLite ${response.status}`);
    return { slug };
}

export async function isKnownFreeVideoSubscriber(subscriberId: string): Promise<boolean> {
    try {
        return !!(await fetchSubscriber(subscriberId));
    } catch {
        return false;
    }
}

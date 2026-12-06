import "server-only";
import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION;

// Le dataset est privé : toute lecture passe par le serveur avec le jeton.
// "published" garde le comportement d'avant (sans jeton, les brouillons n'étaient pas visibles).
export const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    token: process.env.SANITY_API_TOKEN,
    perspective: "published",
});

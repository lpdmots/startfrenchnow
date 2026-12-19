import slugs from "./fideIllustrations.json";

// Les deux vues partagent la même illustration, même quand le titre est traduit.
const illustrated = new Set(slugs);
export function fideIllustration(slug?:string){
    return slug && illustrated.has(slug) ? `/images/fide/lessons/${slug}.webp` : null;
}

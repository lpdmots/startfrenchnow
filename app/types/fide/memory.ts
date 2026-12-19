// Vocabulaire FIDE (page « Mon vocabulaire ») : ce qui part vers le navigateur.

import type { VocabFormat, VocabStatus, VocabWordState } from "@/app/lib/fideMemoryRules";

export type { VocabFormat, VocabStatus, VocabWordState };

export interface VocabWord {
    id: string;
    fr: string;
    en: string;
    /** Clé S3/CloudFront de l'audio du mot seul. */
    audio?: string | null;
    /** Clé S3/CloudFront de l'image du mot (seulement pour un mot qu'on peut dessiner). */
    image?: string | null;
}

/** Une leçon qui a du vocabulaire à réviser. */
export interface VocabTheme {
    postId: string;
    slug: string;
    title: string;
    words: VocabWord[];
    /** Vidéo vue par l'élève. */
    watched: boolean;
    /** Dans la révision (choix de l'élève, sinon : vidéo vue). */
    on: boolean;
}

export interface VocabOverview {
    today: string;
    /** Dans l'ordre du Pack. */
    themes: VocabTheme[];
    /** Progrès enregistrés, par identifiant de mot. */
    states: Record<string, VocabWordState>;
    formats: VocabFormat[];
}

/** Chiffres du tableau de bord (mots des thèmes suivis, exclus non comptés). */
export type VocabStats = { due: number; learning: number; learned: number; total: number };

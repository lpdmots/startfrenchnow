// Vocabulaire du Pack FIDE (page « Mon vocabulaire ») : règles de révision (fonctions pures, sans accès à la base).
//
// Décisions de Nicolas (18.12.2026) :
// - Seulement des noms simples avec l'article (champ « vocab » des Leçons FIDE).
// - Les mots d'une leçon entrent quand sa vidéo est vue. Un interrupteur par thème ; le retirer garde les progrès.
//   Les leçons pas encore vues peuvent être ajoutées à la main.
// - Pas de quota. 3 étapes sur 3 jours différents, puis le mot est appris. Pas de contrôle à 30 ni à 90 jours.
// - Une seule étape par jour : une erreur laisse le mot à son étape, il revient le lendemain.
// - « Exclure des révisions » : le mot ne revient plus (on peut le remettre).
// - Exercices par défaut : jour 1 paires, jour 2 choix parmi 4, jour 3 lettres ; réglables par l'élève.
// - L'entraînement libre ne change rien aux étapes (rien n'est enregistré).

export const LEARNED_STEP = 3;

export const VOCAB_FORMATS = ["pairs", "choice", "listen", "letters", "write"] as const;
export type VocabFormat = (typeof VOCAB_FORMATS)[number];
export const DEFAULT_FORMATS: VocabFormat[] = ["pairs", "choice", "letters"];

/** État d'un mot chez un élève. id = identifiant du mot (le même dans toutes les leçons). Jours au format AAAA-MM-JJ, heure de Zurich. */
export interface VocabWordState {
    id: string;
    /** Étapes réussies : 0, 1, 2 ; 3 = appris. */
    step: number;
    /** Dernier jour où le mot a été travaillé dans la révision du jour. */
    lastDay: string | null;
    excluded: boolean;
}

/** Jour en cours à Zurich (AAAA-MM-JJ). */
export function zurichDay(date: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export const emptyWord = (id: string): VocabWordState => ({ id, step: 0, lastDay: null, excluded: false });

export const isLearned = (s: VocabWordState) => s.step >= LEARNED_STEP;
export const isOut = (s: VocabWordState) => s.excluded || isLearned(s);

/** À faire aujourd'hui : ni appris ni exclu, et pas déjà travaillé aujourd'hui. */
export const isDue = (s: VocabWordState, today: string) => !isOut(s) && (!s.lastDay || s.lastDay < today);

/** Résultat d'un mot dans la révision du jour. Un mot pas « à faire » ne bouge pas (une étape par jour). */
export function applyResult(s: VocabWordState, ok: boolean, today: string): VocabWordState {
    if (!isDue(s, today)) return s;
    return { ...s, step: ok ? Math.min(LEARNED_STEP, s.step + 1) : s.step, lastDay: today };
}

/** Remettre en révision : le mot reprend à sa dernière étape (au plus la 3e) et peut revenir dès aujourd'hui. */
export const reinclude = (s: VocabWordState): VocabWordState => ({ ...s, excluded: false, step: Math.min(s.step, LEARNED_STEP - 1), lastDay: null });

/** Un thème est dans la révision : choix de l'élève, sinon oui si la vidéo est vue. */
export const isThemeOn = (choice: boolean | undefined, watched: boolean) => choice ?? watched;

export const cleanFormats = (formats: unknown): VocabFormat[] => {
    const list = Array.isArray(formats) ? formats : [];
    return DEFAULT_FORMATS.map((d, k) => ((VOCAB_FORMATS as readonly string[]).includes(list[k]) ? (list[k] as VocabFormat) : d));
};

export type VocabStatus = "new" | "learning" | "learned" | "excluded";

export function statusOf(s: VocabWordState): VocabStatus {
    if (s.excluded) return "excluded";
    if (isLearned(s)) return "learned";
    if (s.step === 0 && !s.lastDay) return "new";
    return "learning";
}

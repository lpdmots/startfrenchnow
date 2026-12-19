import type { LessonLang } from "@/app/types/fide/lesson";

const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME || "";

/** Adresse publique d'un fichier audio rangé sur S3/CloudFront. */
export const audioUrl = (key?: string | null) => (key ? (/^https?:\/\//.test(key) ? key : cloudFrontDomain + key.replace(/^\/+/, "")) : "");

/** Texte dans la langue choisie, avec repli sur l'autre langue. */
export function pick(obj: unknown, field: string, lang: LessonLang): string {
    const o = (obj ?? {}) as Record<string, unknown>;
    const main = o[`${field}_${lang}`];
    const other = o[`${field}_${lang === "fr" ? "en" : "fr"}`];
    if (typeof main === "string" && main.trim()) return main;
    return typeof other === "string" ? other : "";
}

export function pickArray<T>(obj: unknown, field: string, lang: LessonLang): T | undefined {
    const o = (obj ?? {}) as Record<string, unknown>;
    const main = o[`${field}_${lang}`] as T | undefined;
    const other = o[`${field}_${lang === "fr" ? "en" : "fr"}`] as T | undefined;
    return Array.isArray(main) && main.length ? main : other;
}

/** Espaces insécables du français avant ? ! : ; » et après « ; « venir → venu » reste d'un seul tenant. */
export const nb = (s: string) =>
    (s || "")
        .replace(/ ([?!:;»])/g, " $1")
        .replace(/« /g, "« ")
        .replace(/ → /g, "\u00a0→\u00a0");

/** "03:13" ou "1:02:03" → secondes. */
export function toSeconds(time?: string | null): number {
    if (!time) return 0;
    const parts = time
        .trim()
        .split(":")
        .map((n) => Number(n) || 0);
    return parts.reduce((acc, n) => acc * 60 + n, 0);
}

/* ---------- Correction ---------- */

// Majuscules, espaces en trop et ponctuation finale ignorés ; apostrophe courbe = droite.
export const normalizeAnswer = (s: string) =>
    (s || "")
        .trim()
        .toLowerCase()
        .replace(/[’‘`]/g, "'")
        .replace(/\s+/g, " ")
        .replace(/[\s.!?…;,:]+$/, "");

export const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

export type BlankStatus = "empty" | "ok" | "warn" | "ko";

/** Juste ; juste mais accent oublié (« warn ») ; faux. */
export function checkBlank(value: string, answers: string[]): { status: BlankStatus; answer: string } {
    const v = normalizeAnswer(value);
    const list = (answers || []).filter(Boolean);
    if (!v) return { status: "empty", answer: list[0] ?? "" };
    for (const a of list) if (v === normalizeAnswer(a)) return { status: "ok", answer: a };
    for (const a of list) if (stripAccents(v) === stripAccents(normalizeAnswer(a))) return { status: "warn", answer: a };
    return { status: "ko", answer: list[0] ?? "" };
}

/** Mélange déterministe (même résultat côté serveur et navigateur), jamais dans l'ordre de départ. */
export function seededShuffle<T>(items: T[], seed: string): T[] {
    if (items.length < 2) return items.slice();
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    const rand = () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
    const a = items.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.every((x, i) => x === items[i])) a.push(a.shift() as T);
    return a;
}

export const percent = (score: number, lang: LessonLang = "fr") => `${Math.round(score * 100)}${lang === "fr" ? " %" : "%"}`;

/* ---------- Textes de l'interface ---------- */

export const UI = {
    fr: {
        testBanner: "Leçon d'essai : contenu provisoire, pas encore relu.",
        chapters: "Chapitres",
        chapterCount: (n: number) => (n === 1 ? "1 chapitre" : n + " chapitres"),
        tabs: { summary: "Résumé", words: "Mots clés", exercises: "Exercices", cards: "Cartes" },
        next: { resume: "Lire le résumé", mots: "Revoir les mots clés", exercices: "Passer aux exercices", cartes: "Réviser avec les cartes" },
        phrase: "La phrase à retenir",
        previousPhrase: "Phrase précédente",
        nextPhrase: "Phrase suivante",
        expand: "Tout déplier",
        collapse: "Tout replier",
        search: "Rechercher un mot",
        noMatches: "Aucun mot trouvé.",
        exercise: "Exercice",
        tabsLabel: "Parties de la leçon",
        summaryTitle: "Résumé",
        situations: (n: number) => `Les ${n} situations`,
        summaryHelp: "Touchez un mot souligné pour voir sa traduction.",
        langGroup: "Langue des explications",
        english: "English",
        callouts: { exam: "À l'examen", tip: "Mon conseil", warning: "Attention" },
        listenCall: "Écouter le dialogue",
        stop: "Arrêter",
        wordsTitle: "Mots et expressions",
        wordsHelp: "Touchez le haut-parleur pour m'entendre. Pour un mot court, je lis la phrase d'exemple.",
        listen: "Écouter",
        exercisesTitle: "À vous de jouer",
        exercisesHelp: "Une explication s'affiche après chaque réponse.",
        done: "Faits",
        best: "Meilleur score",
        bestShort: "Meilleur",
        redo: "Recommencer",
        check: "Vérifier",
        kinds: {
            fideExListen: "Écouter",
            fideExFill: "Compléter",
            fideExOrder: "Remettre en ordre",
            fideExMatch: "Associer",
            fideExTrueFalse: "Vrai ou faux",
        },
        listenHelp: "Écoutez autant de fois que vous voulez.",
        bravo: "Bravo.",
        notQuite: "Pas tout à fait.",
        fillEmpty: "Écrivez un mot dans chaque case.",
        fillOk: (n: string) => `${n}Juste.`,
        fillWarn: (n: string, a: string) => `${n}Juste, mais attention à l'accent : on écrit « ${a} ».`,
        fillKo: (n: string, a: string, alts: string[]) => `${n}Réponse attendue : « ${a} »${alts.length ? ` (ou ${alts.map((x) => `« ${x} »`).join(", ")})` : ""}.`,
        missingWord: (n: number) => `Mot manquant, phrase ${n}`,
        orderHint: "Touchez une réplique placée pour la retirer.",
        orderResult: (good: number, total: number) => `${good} sur ${total} à la bonne place.`,
        matchResult: (good: number, total: number) => `${good} sur ${total}.`,
        matchPairs: "Les bonnes paires :",
        trueLabel: "Vrai",
        falseLabel: "Faux",
        seeAt: (t: string) => `Revoir à ${t}`,
        cardsTitle: "Cartes de révision",
        cardsHelp: "Lisez l'anglais, dites la phrase en français à voix haute, puis retournez la carte.",
        cardOf: (i: number, n: number) => `Carte ${i} sur ${n}`,
        sayIt: "Dites-le en français, puis retournez la carte.",
        tapNext: "Touchez la carte pour passer à la suivante",
        flip: "Retourner",
        listenAgain: "Réécouter",
        prevCard: "Carte précédente",
        nextCard: "Carte suivante",
        cardAria: (en: string) => `Carte : ${en}. Appuyez pour retourner, puis pour passer à la suivante.`,
        cardsNote: "Ici, c'est un entraînement libre, pour le plaisir de répéter.",
        french: "Français",
        tipEnglish: "English",
        notSaved: "Connectez-vous avec le Pack pour garder vos résultats.",
    },
    en: {
        testBanner: "Trial lesson: provisional content, not reviewed yet.",
        chapters: "Chapters",
        chapterCount: (n: number) => (n === 1 ? "1 chapter" : n + " chapters"),
        tabs: { summary: "Summary", words: "Vocabulary", exercises: "Exercises", cards: "Cards" },
        next: { resume: "Read the summary", mots: "Review vocabulary", exercices: "Try the exercises", cartes: "Review with cards" },
        phrase: "Key phrase",
        previousPhrase: "Previous phrase",
        nextPhrase: "Next phrase",
        expand: "Expand all",
        collapse: "Collapse all",
        search: "Search for a word",
        noMatches: "No matching words.",
        exercise: "Exercise",
        tabsLabel: "Lesson sections",
        summaryTitle: "Summary",
        situations: (n: number) => `${n} situations`,
        summaryHelp: "Tap an underlined word to see its translation.",
        langGroup: "Language of the explanations",
        english: "English",
        callouts: { exam: "In the exam", tip: "My advice", warning: "Careful" },
        listenCall: "Listen to the dialogue",
        stop: "Stop",
        wordsTitle: "Words and phrases",
        wordsHelp: "Tap the speaker to hear me. For a short word, I read the example sentence.",
        listen: "Listen",
        exercisesTitle: "Your turn",
        exercisesHelp: "An explanation appears after each answer.",
        done: "Done",
        best: "Best score",
        bestShort: "Best",
        redo: "Try again",
        check: "Check",
        kinds: {
            fideExListen: "Listen",
            fideExFill: "Fill in the blank",
            fideExOrder: "Put in order",
            fideExMatch: "Match",
            fideExTrueFalse: "True or false",
        },
        listenHelp: "Listen as many times as you like.",
        bravo: "Well done.",
        notQuite: "Not quite.",
        fillEmpty: "Write a word in each box.",
        fillOk: (n: string) => `${n}Correct.`,
        fillWarn: (n: string, a: string) => `${n}Correct, but watch the accent: it's written “${a}”.`,
        fillKo: (n: string, a: string, alts: string[]) => `${n}Expected answer: “${a}”${alts.length ? ` (or ${alts.map((x) => `“${x}”`).join(", ")})` : ""}.`,
        missingWord: (n: number) => `Missing word, sentence ${n}`,
        orderHint: "Tap a placed line to remove it.",
        orderResult: (good: number, total: number) => `${good} out of ${total} in the right place.`,
        matchResult: (good: number, total: number) => `${good} out of ${total}.`,
        matchPairs: "The right pairs:",
        trueLabel: "True",
        falseLabel: "False",
        seeAt: (t: string) => `Watch again at ${t}`,
        cardsTitle: "Review cards",
        cardsHelp: "Read the English, say it in French out loud, then flip the card.",
        cardOf: (i: number, n: number) => `Card ${i} of ${n}`,
        sayIt: "Say it in French, then flip the card.",
        tapNext: "Tap the card to go to the next one",
        flip: "Flip",
        listenAgain: "Listen again",
        prevCard: "Previous card",
        nextCard: "Next card",
        cardAria: (en: string) => `Card: ${en}. Press to flip, then to go to the next one.`,
        cardsNote: "This is free practice: repeat as often as you like.",
        french: "French",
        tipEnglish: "English",
        notSaved: "Log in with the Pack to keep your results.",
    },
} as const;

export type UIText = (typeof UI)["fr"] | (typeof UI)["en"];

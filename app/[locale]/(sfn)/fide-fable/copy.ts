import type { Locale } from "@/i18n";

// Les textes de la page viennent des dictionnaires du site (ceux de /fide).
// Ici : seulement les mots que la nouvelle mise en page ajoute (onglets, agenda, tableau des niveaux, schémas).

/** Les rubriques de la page, dans l'ordre des onglets. */
export const SECTION_IDS = ["fg-test", "fg-niveau", "fg-epreuves", "fg-preparer", "fg-conseils", "fg-questions"] as const;

export type LevelKey = "A1" | "A2" | "B1";
export type RouteKey = "permitB" | "permitC" | "permitCEarly" | "naturalization";

/**
 * Niveaux minimums par démarche : les mêmes que sur /fide.
 * Le permis C anticipé (B1 oral + A1 écrit) vient du dictionnaire du site : texte du permis C dans « Quel niveau » et question « De quel niveau j'ai besoin ? ».
 */
export const ROUTES: { key: RouteKey; oral: LevelKey; written?: LevelKey }[] = [
    { key: "permitB", oral: "A1" },
    { key: "permitC", oral: "A2", written: "A1" },
    { key: "permitCEarly", oral: "B1", written: "A1" },
    { key: "naturalization", oral: "B1", written: "A2" },
];

const fr = {
    tabs: {
        aria: "Rubriques du guide",
        names: ["Le test", "Mon niveau", "Les épreuves", "Se préparer", "Conseils", "Questions"],
        pdf: "Guide PDF",
    },
    agenda: {
        title: "Le déroulé du test",
        note: "À l'échelle des durées",
        oral: "Oral",
        oralTime: "40 min",
        written: "Écrit",
        writtenTime: "60 min",
        slots: {
            speaking: { name: "Parler", time: "15 à 20 min", line: "Face à deux examinateurs" },
            listening: { name: "Comprendre", time: "20 min", line: "Des audios du quotidien" },
            writing: { name: "Lire et écrire", time: "60 min", line: "Trois modules : un texte à lire, puis un message à écrire." },
        },
        gap: "Deux parties séparées : vous pouvez en repasser une seule.",
        result: "Résultat pour l'oral, et pour l'écrit",
    },
    overview: {
        parts: "Deux parties, deux résultats",
        levels: "Trois niveaux possibles",
    },
    board: {
        aria: "Niveau minimum par démarche",
        route: "Votre démarche",
        oral: "Oral",
        written: "Écrit",
        early: {
            title: "Permis C anticipé",
            level: "B1 oral + A1 écrit",
            text: "Pour un permis C anticipé, le minimum fédéral est B1 à l'oral et A1 à l'écrit.",
            preparation: "Priorité : l'oral B1. L'écrit reste au niveau A1.",
        },
    },
    exams: {
        rail: "Place dans le test",
        watch: "Regarder la vidéo",
        fork: { title: "Le parcours de l'épreuve", start: "Départ", up: "si l'A2 est bien réussi", down: "si l'A2 est trop difficile" },
        weight: { title: "La note de l'oral", speaking: "Parler", listening: "Comprendre" },
        modules: { title: "Les modules de l'écrit", low: "A1 à A2", high: "A2 à B1", module: "Module" },
    },
    tips: {
        done: "C'est prêt",
        count: "{n} sur {total}",
    },
    guides: { read: "Lire le guide" },
};

const en: typeof fr = {
    tabs: {
        aria: "Guide sections",
        names: ["The test", "My level", "The sections", "Prepare", "Tips", "Questions"],
        pdf: "PDF guide",
    },
    agenda: {
        title: "How the test unfolds",
        note: "Drawn to scale",
        oral: "Oral",
        oralTime: "40 min",
        written: "Written",
        writtenTime: "60 min",
        slots: {
            speaking: { name: "Speaking", time: "15 to 20 min", line: "With two examiners" },
            listening: { name: "Listening", time: "20 min", line: "Everyday recordings" },
            writing: { name: "Reading and writing", time: "60 min", line: "Three modules: a text to read, then a message to write." },
        },
        gap: "Two separate parts: you can retake just one.",
        result: "A result for the oral, and for the written part",
    },
    overview: {
        parts: "Two parts, two results",
        levels: "Three possible levels",
    },
    board: {
        aria: "Minimum level for each application",
        route: "Your application",
        oral: "Speaking",
        written: "Writing",
        early: {
            title: "Early permit C",
            level: "B1 speaking + A1 writing",
            text: "For an early C permit, the federal minimum is B1 for speaking and A1 for writing.",
            preparation: "Priority: B1 speaking. Writing stays at A1.",
        },
    },
    exams: {
        rail: "Place in the test",
        watch: "Watch the video",
        fork: { title: "How the section unfolds", start: "Start", up: "if A2 goes well", down: "if A2 is too hard" },
        weight: { title: "Your oral result", speaking: "Speaking", listening: "Listening" },
        modules: { title: "The written modules", low: "A1 to A2", high: "A2 to B1", module: "Module" },
    },
    tips: {
        done: "All set",
        count: "{n} of {total}",
    },
    guides: { read: "Read the guide" },
};

export type GuideCopy = typeof fr;

export const guideCopy = (locale: Locale): GuideCopy => (locale === "fr" ? fr : en);

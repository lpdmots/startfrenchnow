// Textes propres à cette version d'essai. Le reste vient de « Fide.MockExamsPage » dans les dictionnaires.
const fr = {
    kicker: "Test FIDE · A1-A2 ou A2-B1",
    meta: { duration: "Environ 1 heure", online: "100 % en ligne", result: "Résultat immédiat" },
    sheet: { label: "Exemple de résultat", oral: "Oral", written: "Écrit", reached: "Niveau atteint" },
    nav: { aria: "Sommaire de la page", steps: ["Épreuves", "En ligne", "Avis", "Tarif", "Questions"], cta: "Acheter", price: "20 CHF" },
    speaking: {
        chip: "Jeu de rôle",
        examiner: "Bonjour ! Je peux vous aider ?",
        transcriptLabel: "Transcription",
        transcript: "Bonjour, je voudrais envoyer ce colis en France, s’il vous plaît.",
        tries: "Essai 1 sur 3",
    },
    listening: { chip: "Situation 2", audio: "Audio", question: "Que veut faire le client ?", playing: "Écoute en cours" },
    readWrite: {
        chip: "Écrire un message",
        docTitle: "Fête des voisins",
        docMeta: "Samedi 14 juin · 17 h · dans la cour",
        task: "Vous répondez à l’invitation.",
        answer: "Bonjour Madame Favre, merci pour l’invitation. Je viens avec plaisir samedi. J’apporte un gâteau.",
        words: "14 mots",
        saved: "Réponse enregistrée",
    },
    video: { play: "Voir la présentation" },
    reviews: { prev: "Avis précédents", next: "Avis suivants", atTest: "au test FIDE", lessons: "leçons" },
    offer: { unit: "1 examen blanc complet" },
};

const en: typeof fr = {
    kicker: "FIDE test · A1-A2 or A2-B1",
    meta: { duration: "About 1 hour", online: "100% online", result: "Instant result" },
    sheet: { label: "Sample result", oral: "Speaking", written: "Writing", reached: "Level reached" },
    nav: { aria: "On this page", steps: ["Sections", "Online", "Reviews", "Price", "Questions"], cta: "Buy", price: "CHF 20" },
    speaking: {
        chip: "Role play",
        examiner: "Bonjour ! Je peux vous aider ?",
        transcriptLabel: "Transcript",
        transcript: "Bonjour, je voudrais envoyer ce colis en France, s’il vous plaît.",
        tries: "Attempt 1 of 3",
    },
    listening: { chip: "Situation 2", audio: "Audio", question: "Que veut faire le client ?", playing: "Now playing" },
    readWrite: {
        chip: "Write a message",
        docTitle: "Fête des voisins",
        docMeta: "Samedi 14 juin · 17 h · dans la cour",
        task: "Vous répondez à l’invitation.",
        answer: "Bonjour Madame Favre, merci pour l’invitation. Je viens avec plaisir samedi. J’apporte un gâteau.",
        words: "14 words",
        saved: "Answer saved",
    },
    video: { play: "Watch the presentation" },
    reviews: { prev: "Previous reviews", next: "Next reviews", atTest: "on the FIDE test", lessons: "lessons" },
    offer: { unit: "1 full mock exam" },
};

export type FableCopy = typeof fr;
export const fableCopy = (locale: string): FableCopy => (locale === "fr" ? fr : en);
export const SECTION_IDS = ["eb-epreuves", "eb-en-ligne", "eb-avis", "eb-tarif", "eb-questions"] as const;

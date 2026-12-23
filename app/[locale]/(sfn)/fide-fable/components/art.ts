/** Les dessins de la page, réunis ici pour les changer d'un seul endroit. */
export const ART = {
    speaking: { src: "/images/fide/pack-fide-fable/parler.webp", width: 800, height: 766 },
    listening: { src: "/images/fide/dashboard/ecouter.webp", width: 800, height: 800 },
    writing: { src: "/images/fide/lessons/scenarios-types-fide-ecrit-a2.webp", width: 567, height: 636 },
    permit: { src: "/images/fide/home-fable/suisse.webp", width: 1200, height: 800 },
    // À remplacer par le dessin « guide PDF » quand il existe (voir les prompts donnés à Nicolas).
    pdf: { src: "/images/fide/fide-fable/guide-pdf.webp", width: 900, height: 775 },
    pack: { src: "/images/fide/dashboard/reviser.webp", width: 800, height: 800 },
    mockExams: { src: "/images/fide/dashboard/examen-blanc.webp", width: 800, height: 571 },
    privateCourses: { src: "/images/fide/dashboard/cours-prives.webp", width: 800, height: 571 },
    tips: { src: "/images/fide/fide-fable/jour-j.webp", width: 900, height: 701 },
    call: { src: "/images/fide/fide-fable/entretien.webp", width: 1000, height: 565 },
    questions: { src: "/images/fide/home-fable/questions.webp", width: 900, height: 1001 },
} as const;

/** Les situations du quotidien : un dessin de leçon par thème. */
export const SITUATIONS = [
    { key: "housing", src: "/images/fide/lessons/rechercher-un-logement.webp", width: 636, height: 607 },
    { key: "transport", src: "/images/fide/lessons/les-transports-le-train.webp", width: 800, height: 771 },
    { key: "health", src: "/images/fide/lessons/la-sante-dialogues-et-vocabulaire.webp", width: 558, height: 620 },
    { key: "shopping", src: "/images/fide/lessons/faire-un-achat.webp", width: 638, height: 632 },
    { key: "work", src: "/images/fide/lessons/le-travail-vocabulaire.webp", width: 568, height: 629 },
] as const;

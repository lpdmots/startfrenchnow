import { defineArrayMember, defineField, defineType } from "sanity";

// Leçon FIDE : le contenu sous la vidéo d'une leçon du Pack (résumé, mots, exercices, cartes).
// Un document par leçon, relié à son post. Chaque texte existe en français (_fr) et en anglais (_en) ;
// les phrases d'exemple restent en français dans les deux langues.
// Contenu payant : il n'est lu que côté serveur, après contrôle de l'accès au Pack (voir app/lib/fideLesson.ts).

const TIME_RE = /^(\d+:)?\d{1,2}:\d{2}$/;
const timeRule = (Rule: any) =>
    Rule.custom((value?: string) => (!value || TIME_RE.test(value.trim()) ? true : "Format attendu : minutes:secondes, par exemple 03:13"));

const AUDIO_DESCRIPTION = "Clé du fichier mp3 sur S3/CloudFront, comme les sons du vocabulaire. Ex. : sons/fide-lecons/prendre-reporter-annuler-un-rendez-vous/ex-annuler.mp3";

const audioField = (name = "audio", title = "Audio (clé S3/CloudFront)") =>
    defineField({
        name,
        title,
        type: "string",
        description: AUDIO_DESCRIPTION,
    });

const textFr = (name: string, title: string, required = false) =>
    defineField({ name: `${name}_fr`, title: `${title} (FR)`, type: "string", validation: required ? (Rule) => Rule.required() : undefined });
const textEn = (name: string, title: string, required = false) =>
    defineField({ name: `${name}_en`, title: `${title} (EN)`, type: "string", validation: required ? (Rule) => Rule.required() : undefined });

const explanationFields = [
    defineField({ name: "explanation_fr", title: "Explication d'une ligne (FR)", type: "text", rows: 2 }),
    defineField({ name: "explanation_en", title: "Explication d'une ligne (EN)", type: "text", rows: 2 }),
];

const instructionFields = [textFr("instruction", "Consigne", true), textEn("instruction", "Consigne")];

const FrQuote = (props: any) => <q lang="fr">{props.children}</q>;
const GlossMark = (props: any) => <span style={{ borderBottom: "2px dotted #1c92ff" }}>{props.children}</span>;

// Texte du résumé : des points courts. Deux marques en plus du gras :
// « Phrase en français » (affichée entre guillemets) et « Traduction » (mot traduit au toucher ou au survol).
const summaryText = (title: string) =>
    defineField({
        name: title,
        type: "array",
        of: [
            defineArrayMember({
                type: "block",
                styles: [{ title: "Normal", value: "normal" }],
                lists: [{ title: "Points", value: "bullet" }],
                marks: {
                    decorators: [
                        { title: "Gras", value: "strong" },
                        { title: "Phrase en français « »", value: "fr", icon: () => "«»", component: FrQuote },
                    ],
                    annotations: [
                        {
                            name: "gloss",
                            title: "Traduction au survol",
                            type: "object",
                            icon: () => "EN",
                            components: { annotation: GlossMark },
                            fields: [defineField({ name: "en", title: "Traduction anglaise", type: "string", validation: (Rule) => Rule.required() })],
                        },
                    ],
                },
            }),
        ],
    });

const COLORS = [
    { title: "Jaune", value: "yellow" },
    { title: "Bleu", value: "blue" },
    { title: "Violet", value: "purple" },
    { title: "Corail", value: "coral" },
    { title: "Vert", value: "green" },
];

// ---------- Résumé : parties, encadrés, schémas ----------

const summarySection = defineArrayMember({
    type: "object",
    name: "fideSummarySection",
    title: "Partie (points courts)",
    fields: [
        textFr("title", "Titre", true),
        textEn("title", "Titre"),
        defineField({ name: "color", title: "Couleur", type: "string", options: { list: COLORS, layout: "radio", direction: "horizontal" }, initialValue: "yellow" }),
        { ...summaryText("body_fr"), title: "Points (FR)" },
        { ...summaryText("body_en"), title: "Points (EN) — les exemples restent en français" },
    ],
    preview: { select: { title: "title_fr" }, prepare: ({ title }) => ({ title, subtitle: "Partie du résumé" }) },
});

const summaryCallout = defineArrayMember({
    type: "object",
    name: "fideSummaryCallout",
    title: "Encadré",
    fields: [
        defineField({
            name: "kind",
            title: "Sorte",
            type: "string",
            options: {
                list: [
                    { title: "Conseil pour l'examen (étoile)", value: "exam" },
                    { title: "Conseil (ampoule)", value: "tip" },
                    { title: "Attention (triangle)", value: "warning" },
                ],
                layout: "radio",
            },
            initialValue: "exam",
        }),
        { ...summaryText("text_fr"), title: "Texte (FR)" },
        { ...summaryText("text_en"), title: "Texte (EN)" },
    ],
    preview: { select: { kind: "kind" }, prepare: ({ kind }) => ({ title: "Encadré", subtitle: kind }) },
});

const diagramHead = [
    textFr("title", "Titre du schéma", true),
    textEn("title", "Titre du schéma"),
    textFr("lead", "Phrase d'introduction"),
    textEn("lead", "Phrase d'introduction"),
];

const diagramDialogue = defineArrayMember({
    type: "object",
    name: "fideDiagramDialogue",
    title: "Schéma : dialogue en étapes (appel, échange)",
    fields: [
        ...diagramHead,
        textFr("leftLabel", "Étiquette à gauche (ex. Vous)"),
        textEn("leftLabel", "Étiquette à gauche (ex. You)"),
        textFr("rightLabel", "Étiquette à droite (ex. Le cabinet)"),
        textEn("rightLabel", "Étiquette à droite (ex. The practice)"),
        defineField({
            name: "steps",
            title: "Étapes",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "step",
                    fields: [
                        defineField({
                            name: "side",
                            title: "Côté",
                            type: "string",
                            options: {
                                list: [
                                    { title: "Gauche (vous)", value: "left" },
                                    { title: "Droite (l'autre personne)", value: "right" },
                                ],
                                layout: "radio",
                                direction: "horizontal",
                            },
                            initialValue: "left",
                        }),
                        defineField({ name: "numbered", title: "Numéroter cette étape", type: "boolean", initialValue: true }),
                        textFr("label", "Ce qu'on fait"),
                        textEn("label", "Ce qu'on fait"),
                        defineField({ name: "text", title: "Phrase (en français)", type: "string", validation: (Rule) => Rule.required() }),
                    ],
                    preview: { select: { title: "text", subtitle: "label_fr" } },
                }),
            ],
        }),
        defineField({
            name: "playlist",
            title: "Audio : répliques lues l'une après l'autre (facultatif)",
            description: "Chaque réplique peut éclairer une ou plusieurs étapes (numéros de position : 1 = première étape de la liste).",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "line",
                    fields: [
                        audioField(),
                        defineField({ name: "text", title: "Texte de la réplique (aide à la relecture)", type: "string" }),
                        defineField({ name: "highlight", title: "Étapes à éclairer (positions)", type: "array", of: [{ type: "number" }] }),
                    ],
                    preview: { select: { title: "text", subtitle: "audio" } },
                }),
            ],
        }),
    ],
    preview: { select: { title: "title_fr" }, prepare: ({ title }) => ({ title, subtitle: "Schéma : dialogue" }) },
});

const diagramSteps = defineArrayMember({
    type: "object",
    name: "fideDiagramSteps",
    title: "Schéma : étapes numérotées",
    fields: [
        ...diagramHead,
        defineField({
            name: "items",
            title: "Étapes",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "item",
                    fields: [textFr("title", "Titre", true), textEn("title", "Titre"), defineField({ name: "example", title: "Exemple (en français)", type: "string" })],
                    preview: { select: { title: "title_fr", subtitle: "example" } },
                }),
            ],
        }),
    ],
    preview: { select: { title: "title_fr" }, prepare: ({ title }) => ({ title, subtitle: "Schéma : étapes" }) },
});

const diagramTimeline = defineArrayMember({
    type: "object",
    name: "fideDiagramTimeline",
    title: "Schéma : ligne du temps",
    fields: [
        ...diagramHead,
        defineField({
            name: "events",
            title: "Moments (de gauche à droite)",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "event",
                    fields: [
                        defineField({ name: "when", title: "Repère (en français, ex. hier, maintenant)", type: "string", validation: (Rule) => Rule.required() }),
                        textFr("label", "Explication"),
                        textEn("label", "Explication"),
                        defineField({ name: "example", title: "Exemple (en français)", type: "string" }),
                        defineField({ name: "isNow", title: "C'est « maintenant » (mis en avant)", type: "boolean", initialValue: false }),
                    ],
                    preview: { select: { title: "when", subtitle: "example" } },
                }),
            ],
        }),
    ],
    preview: { select: { title: "title_fr" }, prepare: ({ title }) => ({ title, subtitle: "Schéma : ligne du temps" }) },
});

const diagramTable = defineArrayMember({
    type: "object",
    name: "fideDiagramTable",
    title: "Schéma : tableau",
    fields: [
        ...diagramHead,
        defineField({ name: "columns_fr", title: "En-têtes des colonnes (FR)", type: "array", of: [{ type: "string" }] }),
        defineField({ name: "columns_en", title: "En-têtes des colonnes (EN)", type: "array", of: [{ type: "string" }] }),
        defineField({
            name: "rows",
            title: "Lignes",
            description: "Une case par colonne, dans le même ordre que les en-têtes. Les exemples restent en français ; les libellés peuvent avoir une version anglaise.",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "row",
                    fields: [
                        defineField({ name: "cells", title: "Cases", type: "array", of: [{ type: "string" }] }),
                        defineField({
                            name: "cells_en",
                            title: "Cases (version anglaise)",
                            description: "Facultatif. Les mêmes cases dans l'ordre ; recopier le français pour les exemples à garder en français.",
                            type: "array",
                            of: [{ type: "string" }],
                        }),
                    ],
                    preview: { select: { cells: "cells" }, prepare: ({ cells }) => ({ title: (cells || []).join(" | ") }) },
                }),
            ],
        }),
    ],
    preview: { select: { title: "title_fr" }, prepare: ({ title }) => ({ title, subtitle: "Schéma : tableau" }) },
});

// ---------- Mots et phrases clés ----------

const word = defineArrayMember({
    type: "object",
    name: "fideWord",
    title: "Mot ou phrase",
    fields: [
        defineField({ name: "fr", title: "Français (avec l'article pour un nom)", type: "string", validation: (Rule) => Rule.required() }),
        defineField({ name: "en", title: "Anglais", type: "string", validation: (Rule) => Rule.required() }),
        defineField({ name: "example", title: "Phrase d'exemple (en français)", type: "string" }),
        audioField("audio", "Audio du prof (clé S3/CloudFront)"),
        defineField({
            name: "audioReadsExample",
            title: "L'audio lit la phrase d'exemple",
            description: "À cocher pour un mot court : lu seul, le « un » se perd, le prof lit donc la phrase d'exemple.",
            type: "boolean",
            initialValue: false,
        }),
        defineField({ name: "image", title: "Image (facultative)", type: "image", options: { hotspot: true } }),
        defineField({ name: "inCards", title: "Dans les cartes", type: "boolean", initialValue: true }),
        defineField({
            name: "id",
            title: "Identifiant stable",
            description: "Ne plus le changer une fois la leçon en ligne : la mémorisation (révisions) s'appuie dessus. Unique dans la leçon.",
            type: "slug",
            options: { source: (_doc: any, { parent }: any) => parent?.fr, maxLength: 80 },
            validation: (Rule) =>
                Rule.required().custom((value: any, context: any) => {
                    const current = value?.current;
                    if (!current) return "Identifiant obligatoire";
                    const groups = (context.document?.wordGroups || []) as any[];
                    const count = groups.flatMap((g) => g?.words || []).filter((w: any) => w?.id?.current === current).length;
                    return count > 1 ? "Cet identifiant existe déjà dans la leçon" : true;
                }),
        }),
    ],
    preview: { select: { title: "fr", subtitle: "en", media: "image" } },
});

// ---------- Exercices (5 sortes) ----------

const exListen = defineArrayMember({
    type: "object",
    name: "fideExListen",
    title: "Exercice : écouter et choisir",
    fields: [
        ...instructionFields,
        defineField({
            name: "questions",
            title: "Questions",
            type: "array",
            validation: (Rule) => Rule.min(1),
            of: [
                defineArrayMember({
                    type: "object",
                    name: "question",
                    fields: [
                        audioField(),
                        defineField({ name: "transcript", title: "Ce que dit l'audio (pour la relecture)", type: "string" }),
                        defineField({
                            name: "choices",
                            title: "Choix (en français)",
                            type: "array",
                            of: [
                                defineArrayMember({
                                    type: "object",
                                    name: "choice",
                                    fields: [
                                        defineField({ name: "text", title: "Texte", type: "string", validation: (Rule) => Rule.required() }),
                                        defineField({ name: "correct", title: "Bonne réponse", type: "boolean", initialValue: false }),
                                    ],
                                    preview: {
                                        select: { title: "text", correct: "correct" },
                                        prepare: ({ title, correct }) => ({ title: `${correct ? "✓ " : ""}${title}` }),
                                    },
                                }),
                            ],
                            validation: (Rule) =>
                                Rule.custom((choices?: any[]) => (choices && choices.filter((c) => c?.correct).length === 1 ? true : "Cochez une seule bonne réponse")),
                        }),
                        ...explanationFields,
                    ],
                    preview: { select: { title: "transcript", subtitle: "audio" } },
                }),
            ],
        }),
    ],
    preview: { select: { title: "instruction_fr" }, prepare: ({ title }) => ({ title, subtitle: "Écouter et choisir" }) },
});

const exFill = defineArrayMember({
    type: "object",
    name: "fideExFill",
    title: "Exercice : compléter",
    fields: [
        ...instructionFields,
        defineField({
            name: "questions",
            title: "Phrases à compléter",
            type: "array",
            validation: (Rule) => Rule.min(1),
            of: [
                defineArrayMember({
                    type: "object",
                    name: "question",
                    fields: [
                        defineField({
                            name: "sentence",
                            title: "Phrase, avec ___ à la place du mot qui manque",
                            type: "string",
                            validation: (Rule) =>
                                Rule.required().custom((v?: string) => ((v || "").split("___").length === 2 ? true : "Mettez exactement un ___ dans la phrase")),
                        }),
                        defineField({
                            name: "answers",
                            title: "Réponses acceptées (la première est celle qu'on montre)",
                            description: "Majuscules et point final ne comptent pas. Un accent oublié est accepté mais signalé.",
                            type: "array",
                            of: [{ type: "string" }],
                            validation: (Rule) => Rule.min(1),
                        }),
                        ...explanationFields,
                    ],
                    preview: { select: { title: "sentence", answers: "answers" }, prepare: ({ title, answers }) => ({ title, subtitle: (answers || []).join(" / ") }) },
                }),
            ],
        }),
    ],
    preview: { select: { title: "instruction_fr" }, prepare: ({ title }) => ({ title, subtitle: "Compléter" }) },
});

const exOrder = defineArrayMember({
    type: "object",
    name: "fideExOrder",
    title: "Exercice : remettre dans l'ordre",
    fields: [
        ...instructionFields,
        defineField({
            name: "items",
            title: "Éléments, dans le BON ordre (la page les mélange)",
            type: "array",
            validation: (Rule) => Rule.min(2),
            of: [
                defineArrayMember({
                    type: "object",
                    name: "item",
                    fields: [
                        defineField({ name: "speaker", title: "Qui parle (facultatif, en français)", type: "string" }),
                        defineField({ name: "text", title: "Texte", type: "string", validation: (Rule) => Rule.required() }),
                    ],
                    preview: { select: { title: "text", subtitle: "speaker" } },
                }),
            ],
        }),
        ...explanationFields,
    ],
    preview: { select: { title: "instruction_fr" }, prepare: ({ title }) => ({ title, subtitle: "Remettre dans l'ordre" }) },
});

const exMatch = defineArrayMember({
    type: "object",
    name: "fideExMatch",
    title: "Exercice : associer",
    fields: [
        ...instructionFields,
        defineField({
            name: "pairs",
            title: "Paires (la page mélange la colonne de droite)",
            type: "array",
            validation: (Rule) => Rule.min(2).max(6),
            of: [
                defineArrayMember({
                    type: "object",
                    name: "pair",
                    fields: [
                        defineField({ name: "left", title: "À gauche", type: "string", validation: (Rule) => Rule.required() }),
                        defineField({ name: "right", title: "À droite", type: "string", validation: (Rule) => Rule.required() }),
                    ],
                    preview: { select: { left: "left", right: "right" }, prepare: ({ left, right }) => ({ title: `${left} = ${right}` }) },
                }),
            ],
        }),
        ...explanationFields,
    ],
    preview: { select: { title: "instruction_fr" }, prepare: ({ title }) => ({ title, subtitle: "Associer" }) },
});

const exTrueFalse = defineArrayMember({
    type: "object",
    name: "fideExTrueFalse",
    title: "Exercice : vrai ou faux sur la vidéo",
    fields: [
        ...instructionFields,
        defineField({
            name: "questions",
            title: "Affirmations",
            type: "array",
            validation: (Rule) => Rule.min(1),
            of: [
                defineArrayMember({
                    type: "object",
                    name: "question",
                    fields: [
                        defineField({ name: "statement", title: "Affirmation (en français)", type: "string", validation: (Rule) => Rule.required() }),
                        defineField({ name: "isTrue", title: "C'est vrai", type: "boolean", initialValue: true }),
                        ...explanationFields,
                        defineField({ name: "time", title: "Moment de la vidéo à revoir (mm:ss)", type: "string", validation: timeRule }),
                    ],
                    preview: {
                        select: { title: "statement", isTrue: "isTrue", time: "time" },
                        prepare: ({ title, isTrue, time }) => ({ title, subtitle: `${isTrue ? "Vrai" : "Faux"}${time ? " · " + time : ""}` }),
                    },
                }),
            ],
        }),
    ],
    preview: { select: { title: "instruction_fr" }, prepare: ({ title }) => ({ title, subtitle: "Vrai ou faux sur la vidéo" }) },
});

export default defineType({
    name: "fideLesson",
    title: "Leçon FIDE",
    type: "document",
    groups: [
        { name: "base", title: "Leçon", default: true },
        { name: "summary", title: "Résumé" },
        { name: "words", title: "Mots" },
        { name: "exercises", title: "Exercices" },
        { name: "cards", title: "Cartes" },
    ],
    fields: [
        defineField({
            name: "post",
            title: "Vidéo du Pack (post)",
            type: "reference",
            to: [{ type: "post" }],
            group: "base",
            options: { filter: '"pack_fide" in categories' },
            validation: (Rule) =>
                Rule.required().custom(async (value: any, context: any) => {
                    if (!value?._ref) return true;
                    const id = String(context.document?._id || "").replace(/^drafts\./, "");
                    const count = await context
                        .getClient({ apiVersion: "2023-05-03" })
                        .fetch('count(*[_type == "fideLesson" && post._ref == $ref && !(_id in [$id, "drafts." + $id])])', { ref: value._ref, id });
                    return count > 0 ? "Cette vidéo a déjà une Leçon FIDE" : true;
                }),
        }),
        defineField({
            name: "isTest",
            title: "Document d'essai",
            description: "Contenu d'essai, pas encore relu : à ne pas copier vers le site en ligne.",
            type: "boolean",
            initialValue: false,
            group: "base",
        }),
        defineField({ name: "note", title: "Note interne (jamais affichée)", type: "text", rows: 3, group: "base" }),
        defineField({
            name: "chapters",
            title: "Chapitres de la vidéo",
            type: "array",
            group: "base",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "chapter",
                    fields: [
                        defineField({ name: "start", title: "Début (mm:ss)", type: "string", validation: (Rule) => Rule.required().custom((v?: string) => (TIME_RE.test((v || "").trim()) ? true : "Format attendu : 03:13")) }),
                        textFr("title", "Titre", true),
                        textEn("title", "Titre"),
                    ],
                    preview: { select: { start: "start", title: "title_fr" }, prepare: ({ start, title }) => ({ title: `${start} · ${title}` }) },
                }),
            ],
        }),
        defineField({
            name: "summary",
            title: "Résumé",
            description: "Parties en points courts, encadrés et schémas, dans l'ordre d'affichage. Deux parties qui se suivent s'affichent côte à côte sur ordinateur.",
            type: "array",
            group: "summary",
            of: [summarySection, summaryCallout, diagramDialogue, diagramSteps, diagramTimeline, diagramTable],
        }),
        defineField({
            name: "wordGroups",
            title: "Mots et phrases clés, par groupe",
            type: "array",
            group: "words",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "wordGroup",
                    fields: [textFr("title", "Titre du groupe", true), textEn("title", "Titre du groupe"), defineField({ name: "words", title: "Mots et phrases", type: "array", of: [word] })],
                    preview: { select: { title: "title_fr", words: "words" }, prepare: ({ title, words }) => ({ title, subtitle: `${(words || []).length} élément(s)` }) },
                }),
            ],
        }),
        defineField({
            name: "vocab",
            title: "Vocabulaire à réviser",
            description:
                "Page « Mon vocabulaire » : noms simples avec l'article, liés au thème, sélection serrée (pas d'expressions). Vide pour une leçon de grammaire. Rempli par fide-work/vocab.",
            type: "array",
            group: "words",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "vocabWord",
                    fields: [
                        defineField({
                            name: "id",
                            title: "Identifiant",
                            description: "Ne plus le changer une fois en ligne : les progrès des élèves s'appuient dessus. Le même mot dans deux leçons garde le même identifiant.",
                            type: "string",
                            validation: (Rule) => Rule.required().regex(/^[a-z0-9-]+$/),
                        }),
                        defineField({ name: "fr", title: "Français, avec l'article", type: "string", validation: (Rule) => Rule.required() }),
                        defineField({ name: "en", title: "Anglais", type: "string", validation: (Rule) => Rule.required() }),
                        audioField("audio", "Audio du mot seul (clé S3/CloudFront)"),
                        defineField({
                            name: "image",
                            title: "Image du mot (clé S3/CloudFront)",
                            description: "Seulement pour un mot qu'on peut dessiner ; vide sinon. Remplie par fide-work/vocab (images/fide-vocab/<id>.webp).",
                            type: "string",
                        }),
                    ],
                    preview: { select: { title: "fr", subtitle: "en" } },
                }),
            ],
        }),
        defineField({
            name: "exercises",
            title: "Exercices",
            type: "array",
            group: "exercises",
            of: [exListen, exFill, exOrder, exMatch, exTrueFalse],
        }),
        defineField({
            name: "cards",
            title: "Réglages des cartes",
            type: "object",
            group: "cards",
            description: "Les cartes reprennent les mots cochés « Dans les cartes ». Recto : l'anglais ; verso : le français et l'audio du prof.",
            fields: [
                defineField({ name: "show", title: "Afficher les cartes", type: "boolean", initialValue: true }),
                defineField({ name: "shuffle", title: "Mélanger les cartes à chaque visite", type: "boolean", initialValue: false }),
            ],
        }),
    ],
    preview: {
        select: { title: "post.title", isTest: "isTest" },
        prepare: ({ title, isTest }) => ({ title: title || "Leçon FIDE", subtitle: isTest ? "ESSAI — contenu non relu" : "Leçon FIDE" }),
    },
});

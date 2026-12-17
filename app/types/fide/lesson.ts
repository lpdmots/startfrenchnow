// Document « Leçon FIDE » tel qu'il part vers le navigateur (seulement pour un élève qui a le Pack,
// ou pour la leçon en aperçu gratuit). Les textes existent en _fr et _en ; les exemples restent en français.

import type { PortableTextBlock } from "@portabletext/types";

export type LessonLang = "fr" | "en";

export type FideRichText = PortableTextBlock[];

export interface FideChapter {
    _key: string;
    start: string;
    title_fr?: string;
    title_en?: string;
}

export interface FideSummarySection {
    _type: "fideSummarySection";
    _key: string;
    title_fr?: string;
    title_en?: string;
    color?: "yellow" | "blue" | "purple" | "coral" | "green";
    body_fr?: FideRichText;
    body_en?: FideRichText;
}

export interface FideSummaryCallout {
    _type: "fideSummaryCallout";
    _key: string;
    kind?: "exam" | "tip" | "warning";
    text_fr?: FideRichText;
    text_en?: FideRichText;
}

interface DiagramHead {
    _key: string;
    title_fr?: string;
    title_en?: string;
    lead_fr?: string;
    lead_en?: string;
}

export interface FideDiagramDialogue extends DiagramHead {
    _type: "fideDiagramDialogue";
    leftLabel_fr?: string;
    leftLabel_en?: string;
    rightLabel_fr?: string;
    rightLabel_en?: string;
    steps?: Array<{ _key: string; side?: "left" | "right"; numbered?: boolean; label_fr?: string; label_en?: string; text?: string }>;
    playlist?: Array<{ _key: string; audio?: string; text?: string; highlight?: number[] }>;
}

export interface FideDiagramSteps extends DiagramHead {
    _type: "fideDiagramSteps";
    items?: Array<{ _key: string; title_fr?: string; title_en?: string; example?: string }>;
}

export interface FideDiagramTimeline extends DiagramHead {
    _type: "fideDiagramTimeline";
    events?: Array<{ _key: string; when?: string; label_fr?: string; label_en?: string; example?: string; isNow?: boolean }>;
}

export interface FideDiagramTable extends DiagramHead {
    _type: "fideDiagramTable";
    columns_fr?: string[];
    columns_en?: string[];
    rows?: Array<{ _key: string; cells?: string[]; cells_en?: string[] }>;
}

export type FideSummaryBlock = FideSummarySection | FideSummaryCallout | FideDiagramDialogue | FideDiagramSteps | FideDiagramTimeline | FideDiagramTable;

export interface FideWord {
    _key: string;
    id: string;
    fr: string;
    en: string;
    example?: string;
    audio?: string;
    audioReadsExample?: boolean;
    image?: { asset?: { _ref: string }; hotspot?: unknown; crop?: unknown } | null;
    inCards?: boolean;
}

export interface FideWordGroup {
    _key: string;
    title_fr?: string;
    title_en?: string;
    words?: FideWord[];
}

interface ExerciseHead {
    _key: string;
    instruction_fr?: string;
    instruction_en?: string;
}

interface Explained {
    explanation_fr?: string;
    explanation_en?: string;
}

export interface FideExListen extends ExerciseHead {
    _type: "fideExListen";
    questions?: Array<{ _key: string; audio?: string; transcript?: string; choices?: Array<{ _key: string; text: string; correct?: boolean }> } & Explained>;
}

export interface FideExFill extends ExerciseHead {
    _type: "fideExFill";
    questions?: Array<{ _key: string; sentence?: string; answers?: string[] } & Explained>;
}

export interface FideExOrder extends ExerciseHead, Explained {
    _type: "fideExOrder";
    items?: Array<{ _key: string; speaker?: string; text: string }>;
}

export interface FideExMatch extends ExerciseHead, Explained {
    _type: "fideExMatch";
    pairs?: Array<{ _key: string; left: string; right: string }>;
}

export interface FideExTrueFalse extends ExerciseHead {
    _type: "fideExTrueFalse";
    questions?: Array<{ _key: string; statement: string; isTrue?: boolean; time?: string } & Explained>;
}

export type FideExercise = FideExListen | FideExFill | FideExOrder | FideExMatch | FideExTrueFalse;

export interface FideLesson {
    _id: string;
    isTest?: boolean;
    chapters?: FideChapter[];
    summary?: FideSummaryBlock[];
    wordGroups?: FideWordGroup[];
    exercises?: FideExercise[];
    cards?: { show?: boolean; shuffle?: boolean } | null;
}

/** Résultats d'un élève pour une leçon : clé d'exercice → meilleur score (0..1). */
export type FideLessonResults = Record<string, number>;

/** Ce qu'affiche le sommaire pour une leçon. */
export interface FideLessonStats {
    done: number;
    total: number;
    /** Moyenne des meilleurs scores des exercices faits (0..1), ou null si rien n'est fait. */
    best: number | null;
}

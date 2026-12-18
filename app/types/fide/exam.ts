import { Image } from "../sfn/blog";

export type ExamLevel = "A1" | "A2" | "B1" | "A1+" | "A2+" | "all";

export type ExamCompetence = "Parler" | "Comprendre" | "Lire & Écrire";

export interface Exam {
    description: string;
    title: string;
    image: Image;
    levels: ExamLevel[];
    _id: string;
    competence: ExamCompetence;
    tracks: Track[];
    responses: Response[];
    responsesB1: ResponseB1[];
    isPreview: boolean;
    pdf?: string;
    order?: number;
    secondaryTitle?: string;
}

export type Track = {
    title: string;
    src: string;
    text: string;
    // Pistes « Audio N » seulement, pour la correction : passage qui donne la réponse (souligné),
    // mot décisif dans ce passage (surligné) et piège expliqué en une phrase.
    keyPhrase?: string;
    keyWord?: string;
    trap?: string;
};

export type Response = {
    _key: string;
    image: Image;
    isCorrect: boolean;
};

export type ResponseB1 = {
    _key: string;
    modelAnswer: string;
    correctIf: string;
    partialIf: string;
    incorrectIf: string;
};

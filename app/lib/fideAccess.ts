import type { Exam } from "@/app/types/fide/exam";

type PermissionLike = { referenceKey?: string | null; expiresAt?: string | null };
type Permissions = ReadonlyArray<PermissionLike> | null | undefined;

// Accès aux seules compréhensions orales (examens "Comprendre"), attribué à la main dans le Studio
// aux étudiants en cours privés. Le Pack FIDE donne déjà accès à tous les examens.
export const FIDE_LISTENING_KEY = "fide_listening";

export const hasFideListening = (permissions: Permissions) =>
    !!permissions?.some((p) => p?.referenceKey === FIDE_LISTENING_KEY && (!p.expiresAt || new Date(p.expiresAt).getTime() > Date.now()));

export const isExamUnlocked = (exam: Pick<Exam, "isPreview" | "competence">, { hasPack, hasListening }: { hasPack: boolean; hasListening: boolean }) =>
    hasPack || !!exam.isPreview || (hasListening && exam.competence === "Comprendre");

// Marqueurs sans chemin réel : gardent le type de la carte (PDF ou scénario) sans révéler l'adresse.
const LOCKED_PDF = "locked";
const LOCKED_SCENARIO = "locked-scenarios";

// Examen tel qu'il peut partir vers le navigateur. Sans accès, seuls les champs de la carte sont copiés :
// ni audio, ni texte, ni réponse, ni lien. Liste blanche volontaire : un nouveau champ reste masqué par défaut.
export const toClientExam = (exam: Exam, access: { hasPack: boolean; hasListening: boolean }): Exam => {
    if (isExamUnlocked(exam, access)) return exam;
    return {
        _id: exam._id,
        title: exam.secondaryTitle || exam.title,
        description: exam.description,
        image: exam.image,
        levels: exam.levels,
        competence: exam.competence,
        isPreview: false,
        order: exam.order,
        pdf: exam.pdf ? (exam.pdf.includes("scenarios") ? LOCKED_SCENARIO : LOCKED_PDF) : undefined,
        tracks: [],
        responses: [],
        responsesB1: [],
    };
};

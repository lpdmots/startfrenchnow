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

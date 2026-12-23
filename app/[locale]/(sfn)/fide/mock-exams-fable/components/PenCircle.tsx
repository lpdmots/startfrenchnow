/** Le rond tracé au stylo autour d'une note, repris de la feuille de résultats de l'examen blanc. */
export function PenCircle({ stretch = false }: { stretch?: boolean }) {
    return (
        <svg className="eb-pen" viewBox="0 0 140 106" fill="none" aria-hidden preserveAspectRatio={stretch ? "none" : undefined}>
            <path pathLength={1} d="M74 9C36 4 9 24 9 53c0 29 28 46 62 45 35-1 61-19 60-47C130 23 101 7 60 12" stroke="currentColor" strokeLinecap="round" />
        </svg>
    );
}

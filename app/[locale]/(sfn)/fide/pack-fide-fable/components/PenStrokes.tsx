/** Les traits de stylo de la page : le rond autour d'un prix ou d'une note, et le trait sous un mot. */
export function PenCircle({ stretch = false }: { stretch?: boolean }) {
    return (
        <svg className="pk-pen" viewBox="0 0 140 106" fill="none" aria-hidden preserveAspectRatio={stretch ? "none" : undefined}>
            <path pathLength={1} d="M74 9C36 4 9 24 9 53c0 29 28 46 62 45 35-1 61-19 60-47C130 23 101 7 60 12" stroke="currentColor" strokeLinecap="round" />
        </svg>
    );
}

/** La flèche tracée à la main qui mène d'une étape à l'autre. */
export function PenArrow() {
    return (
        <svg className="pk-pen-arrow" viewBox="0 0 120 60" fill="none" aria-hidden>
            <path pathLength={1} d="M6 44C30 12 72 6 106 30" stroke="currentColor" strokeLinecap="round" />
            <path pathLength={1} d="M90 14l17 16-23 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

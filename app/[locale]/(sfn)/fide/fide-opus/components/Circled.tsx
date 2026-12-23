import type { ReactNode } from "react";

/** La note entourée au stylo de la page de résultats. */
export function Circled({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <span className={`fo-circled ${className}`}>
            {children}
            <svg aria-hidden viewBox="0 0 140 106" fill="none" stroke="currentColor" strokeLinecap="round" preserveAspectRatio="none">
                <path strokeWidth="5" pathLength="1" d="M92 9C54 3 6 25 6 59c0 26 30 42 70 37 36-4 60-25 57-51C130 18 98 7 62 12" />
            </svg>
        </span>
    );
}

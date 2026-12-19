import type { ReactNode } from "react";

export type PartId = "resume" | "mots" | "exercices" | "cartes";

/* Dessins des quatre parties : même trait noir et même ombre franche que l'enveloppe de la page d'accueil.
   Les couleurs sont fixes : le dessin est posé sur un rond coloré, en clair comme en sombre. */
const INK = "#0b0b0b";
const YELLOW = "#ffc431";
const art = { width: 64, height: 64, viewBox: "0 0 64 64", fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const ART: Record<PartId, ReactNode> = {
    // La fiche et le surligneur
    resume: (
        <svg {...art}>
            <rect x="14" y="12" width="34" height="46" rx="4" fill={INK} />
            <rect x="10" y="8" width="34" height="46" rx="4" fill="#fff" />
            <path d="M17 19h20M17 38h20M17 46h11" />
            <path d="M17 28.5h15" stroke="#ff4a60" strokeWidth="6" strokeLinecap="butt" />
            <path d="M52.5 13.5l6 5-17 20.5-7.5 2 .8-7.6z" fill="#1c92ff" />
            <path d="M47 20l6 5" />
        </svg>
    ),
    // Deux bulles
    mots: (
        <svg {...art}>
            <path d="M12 13h32a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H27l-9 9v-9h-6a5 5 0 0 1-5-5V18a5 5 0 0 1 5-5z" fill={INK} />
            <path d="M9 9h32a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H24l-9 9v-9H9a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5z" fill="#fff" />
            <path d="M13 18h22M13 26h13" />
            <path d="M36 33h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-1v7l-8-7h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z" fill={YELLOW} />
            <path d="M39 42.5h12" />
        </svg>
    ),
    // Les cases cochées et le crayon
    exercices: (
        <svg {...art}>
            <rect x="12" y="12" width="36" height="44" rx="4" fill={INK} />
            <rect x="8" y="8" width="36" height="44" rx="4" fill="#fff" />
            <path d="M14.5 20l3 3 5-6M14.5 33l3 3 5-6M29 20h8M29 33h5" />
            <path d="M52 19.5l7 6-19.5 23-8.5 3 1.5-9z" fill={YELLOW} />
            <path d="M46.5 26l7 6" />
        </svg>
    ),
    // Deux cartes
    cartes: (
        <svg {...art}>
            <rect x="20" y="10" width="32" height="40" rx="5" transform="rotate(12 36 30)" fill="#fff" />
            <rect x="14" y="17" width="32" height="40" rx="5" transform="rotate(-8 30 37)" fill={INK} />
            <rect x="10" y="14" width="32" height="40" rx="5" transform="rotate(-8 26 34)" fill={YELLOW} />
            <path d="M18.5 31l14-2M19.7 39l9-1.3" />
        </svg>
    ),
};

/** En-tête d'une partie : la bande noire et le rond coloré du site, une couleur par partie. */
export function PartHead({ part, headingId, title, help, children, art }: { art?: ReactNode; part: PartId; headingId: string; title: string; help: ReactNode; children?: ReactNode }) {
    return (
        <header className="fl-band">
            <span className="fl-disc">{art || ART[part]}</span>
            <div className="fl-band-text">
                <h2 id={headingId}>{title}</h2>
                <p>{help}</p>
            </div>
            {children}
        </header>
    );
}

/* ---------- Petites icônes au trait ---------- */

const line = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const ICONS = {
    exam: (
        <svg {...line}>
            <path d="M9 4H6a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-14A1.5 1.5 0 0 0 18 4h-3" />
            <path d="M9 2.5h6v4H9zM8.5 13.5l2.5 2.5 4.5-5" />
        </svg>
    ),
    tip: (
        <svg {...line}>
            <path d="M9 18h6M10.5 21.5h3M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.8 1 .8 1.7v2h6v-2c0-.7.2-1.2.8-1.7A6.5 6.5 0 0 0 12 2.5z" />
        </svg>
    ),
    warning: (
        <svg {...line}>
            <path d="M12 9.5v4M12 17h.01M10.4 4L2.3 18a1.9 1.9 0 0 0 1.6 2.9h16.2a1.9 1.9 0 0 0 1.6-2.9L13.6 4a1.9 1.9 0 0 0-3.2 0z" />
        </svg>
    ),
    phone: (
        <svg {...line}>
            <path d="M21 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.1 4.2 2 2 0 0 1 3.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
        </svg>
    ),
    person: (
        <svg {...line}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20.5c.6-4 3.7-6 7.5-6s6.9 2 7.5 6" />
        </svg>
    ),
    other: (
        <svg {...line}>
            <path d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4.5V16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        </svg>
    ),
    fideExListen: (
        <svg {...line}>
            <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
            <path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z" />
        </svg>
    ),
    fideExFill: (
        <svg {...line}>
            <path d="M15.5 4.5l4 4L9 19l-5 1 1-5zM13 7l4 4" />
        </svg>
    ),
    fideExOrder: (
        <svg {...line}>
            <path d="M7 4v16M7 20l-3.5-3.5M7 20l3.5-3.5M17 20V4M17 4l-3.5 3.5M17 4l3.5 3.5" />
        </svg>
    ),
    fideExMatch: (
        <svg {...line}>
            <path d="M9.5 14.5l5-5M11 6.5l1.5-1.5a4.6 4.6 0 0 1 6.5 6.5L17.5 13M13 17.5L11.5 19A4.6 4.6 0 0 1 5 12.5L6.5 11" />
        </svg>
    ),
    fideExTrueFalse: (
        <svg {...line}>
            <path d="M2.5 12.5l3.5 3.5 6-7.5M15 9l6 6M21 9l-6 6" />
        </svg>
    ),
};

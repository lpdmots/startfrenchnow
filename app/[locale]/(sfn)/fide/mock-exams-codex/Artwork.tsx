import Image from "next/image";

export function Interview() {
    return (
        <div className="mx-interview" aria-hidden="true">
            <svg viewBox="0 0 600 480" fill="none">
                <path fill="#ffc531" d="M66 353C-24 202 103 85 259 65 437 42 566 122 564 280 563 385 492 451 331 457 215 462 114 434 66 353Z" />
                <g stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M34 124 11 111m35-6L30 80m37 10-5-21M557 306l20-13m-14 32 28-2m-32 21 21 10" />
                    <path d="M539 45q0 26 26 30-25 2-26 30-4-27-27-30 24-4 27-30Z" fill="#00c9a7" />
                    <path d="M29 253q0 22 21 24-19 2-21 25-2-22-21-25 19-4 21-24Z" fill="#ff6374" />
                </g>
            </svg>
            <Image priority src="/images/fide/dashboard/examen-blanc.webp" width={560} height={400} sizes="(max-width: 760px) 85vw, 510px" alt="" />
            <svg className="mx-bubble" viewBox="0 0 160 103" fill="none" stroke="#101010" strokeWidth="3.5" strokeLinejoin="round">
                <path fill="#101010" d="M44 7h72a37 37 0 0 1 0 74H70l-31 18 5-18A37 37 0 0 1 44 7Z" />
                <path fill="white" d="M40 3h72a37 37 0 0 1 0 74H66L35 95l5-18a37 37 0 0 1 0-74Z" />
                <g strokeLinecap="round" strokeWidth="5">
                    <path d="M28 37v6m10-15v24m10-33v42m10-32v22m10-18v14m10-21v28m10-38v48m10-34v20m10-15v10m10-18v26m10-16v6" />
                </g>
            </svg>
        </div>
    );
}

export function BenefitIcon({ name }: { name: "format" | "score" | "level" | "expert" }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            width="54"
            height="54"
            fill="white"
            stroke="#101010"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {name === "format" && (
                <g transform="rotate(-10 32 32)">
                    <rect x="25" y="3" width="15" height="7" rx="2" fill="#ffc531" />
                    <path d="M32 10v5m16 5 5-6m-3-3 6 6" />
                    <circle cx="33" cy="38" r="22" fill="#111" />
                    <circle cx="31" cy="36" r="22" fill="#ffc531" />
                    <circle cx="31" cy="36" r="16" strokeWidth="2" />
                    <path d="M31 25v11l8 5" />
                </g>
            )}
            {name === "score" && (
                <g transform="rotate(8 32 32)">
                    <rect x="12" y="9" width="38" height="50" rx="5" fill="#111" />
                    <rect x="10" y="7" width="38" height="50" rx="5" />
                    <rect x="19" y="3" width="20" height="10" rx="3" fill="#00c9a7" />
                    <path d="M18 23h21m-21 8h13m-13 8h8" />
                    <circle cx="45" cy="44" r="14" fill="#00c9a7" />
                    <path d="m38 44 5 5 9-10" />
                </g>
            )}
            {name === "level" && (
                <>
                    <circle cx="29" cy="35" r="24" fill="#ff6374" />
                    <circle cx="29" cy="35" r="16" />
                    <circle cx="29" cy="35" r="7" fill="#ff6374" />
                    <path d="M29 35 50 14" />
                    <path d="m42 22 1-10 10-9v9l9 1-10 10Z" fill="#ffc531" />
                </>
            )}
            {name === "expert" && (
                <>
                    <path d="M36 21h11a13 13 0 0 1 13 13v4a13 13 0 0 1-8 12l2 9-13-8h-7a13 13 0 0 1-13-13Z" fill="#9d8aff" />
                    <path d="M19 7h11a16 16 0 0 1 0 32h-6l-14 9 2-11A16 16 0 0 1 19 7Z" />
                    <path d="M14 20h21m-21 7h13" />
                </>
            )}
        </svg>
    );
}

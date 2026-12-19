"use client";

import { Check, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import "./practice.css";

export function AnswerChoices({
    options,
    selected,
    correct,
    onChoose,
    binary,
    lang,
}: {
    options: string[];
    selected?: number;
    correct: number;
    onChoose: (i: number) => void;
    binary?: boolean;
    lang: string;
}) {
    const checked = selected !== undefined;
    return (
        <div className={"fp-options" + (binary ? " fp-binary" : "")} lang={lang}>
            {options.map((text, i) => {
                const status = !checked ? "" : i === correct ? "fp-correct" : i === selected ? "fp-wrong" : "fp-quiet";
                return (
                    <button
                        key={i}
                        type="button"
                        className={"fp-option " + status}
                        aria-pressed={i === selected}
                        disabled={checked}
                        onClick={() => onChoose(i)}
                    >
                        <span className="fp-letter" aria-hidden>
                            {binary ? i ? <X size={20} /> : <Check size={20} /> : String.fromCharCode(65 + i)}
                        </span>
                        {text}
                        {status === "fp-correct" ? <Check /> : status === "fp-wrong" ? <X /> : null}
                    </button>
                );
            })}
        </div>
    );
}

export type PairSelection = { side: "left" | "right"; index: number };
type PairProps = {
    left: ReactNode[];
    right: ReactNode[];
    leftLang: "en" | "fr";
    links: Record<number, number>;
    selected?: PairSelection;
    onSelect: (selection: PairSelection) => void;
    locked?: boolean;
    mistake?: { left: number; right: number };
};

// Les indices correspondent aux positions à l'écran, y compris après mélange.
export function PairBoard({ left, right, leftLang, links, selected, onSelect, locked, mistake }: PairProps) {
    const n = left.length;
    const entries = Object.entries(links);
    function column(side: PairSelection["side"], labels: ReactNode[]) {
        return labels.map((label, index) => {
            const row = side === "left" ? index : Number(entries.find(([, r]) => r === index)?.[0]);
            const linked = links[row] != null;
            const active = selected?.side === side && selected.index === index;
            return (
                <button
                    key={side + index}
                    type="button"
                    lang={side === "left" ? leftLang : "fr"}
                    className={"fp-pair fp-" + side + (linked ? " fp-linked" : "") + (mistake?.[side] === index ? " fp-wrong" : "")}
                    aria-pressed={active}
                    disabled={locked && linked}
                    style={{ "--thread": "var(--thread" + (row % 6) + ")" } as CSSProperties}
                    onClick={() => onSelect({ side, index })}
                >
                    <span>{label}</span>
                    <i>{linked ? row + 1 : ""}</i>
                </button>
            );
        });
    }
    return (
        <div className="fp-matching" style={{ "--n": n } as CSSProperties}>
            {column("left", left)}
            <svg viewBox={"0 0 100 " + 100 * n} preserveAspectRatio="none" aria-hidden>
                {entries.map(([key, r]) => {
                    const a = Number(key) * 100 + 50,
                        b = r * 100 + 50;
                    return (
                        <path
                            key={key}
                            d={"M0 " + a + " C44 " + a + ",56 " + b + ",100 " + b}
                            vectorEffect="non-scaling-stroke"
                            stroke={"var(--thread" + (Number(key) % 6) + ")"}
                        />
                    );
                })}
            </svg>
            {column("right", right)}
        </div>
    );
}

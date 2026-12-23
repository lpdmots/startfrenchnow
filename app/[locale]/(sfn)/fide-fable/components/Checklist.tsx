"use client";

import { useId, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

type Props = { title: string; items: ReactNode[]; tone: "purple" | "mint"; done: string; count: string };

/** Une liste du jour J que l'on coche : rien n'est enregistré, c'est un pense-bête. */
export function Checklist({ title, items, tone, done, count }: Props) {
    const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
    const id = useId();
    const total = checked.filter(Boolean).length;
    const complete = total === items.length;

    return (
        <div className={`fg-check is-${tone}${complete ? " is-complete" : ""}`}>
            <p className="fg-check-head">
                <b id={id}>{title}</b>
                <span aria-live="polite">{complete ? done : count.replace("{n}", String(total)).replace("{total}", String(items.length))}</span>
            </p>
            <ul aria-labelledby={id}>
                {items.map((item, i) => (
                    <li key={i}>
                        <label>
                            <input type="checkbox" checked={checked[i]} onChange={() => setChecked((list) => list.map((value, j) => (j === i ? !value : value)))} />
                            <i aria-hidden>
                                <Check size={17} strokeWidth={3.2} />
                            </i>
                            <span>{item}</span>
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    );
}

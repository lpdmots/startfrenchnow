"use client";

import { useEffect, useState, type ReactNode } from "react";

const KEY = "fide-opus-checklist";

/** Les points à réviser et les réflexes du jour J, à cocher. Les coches restent dans le navigateur. */
export function Checklist({ groups, note }: { groups: { title: string; items: ReactNode[] }[]; note: string }) {
    const [done, setDone] = useState<string[]>([]);
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
            if (Array.isArray(saved)) setDone(saved);
        } catch {
            // Stockage indisponible : la liste marche quand même, sans mémoire.
        }
    }, []);
    const toggle = (id: string) => {
        const next = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
        setDone(next);
        try {
            localStorage.setItem(KEY, JSON.stringify(next));
        } catch {
            // Idem.
        }
    };
    return (
        <div className="fo-sheet fo-checklist">
            {groups.map(({ title, items }, group) => (
                <fieldset key={title}>
                    <legend>{title}</legend>
                    {items.map((item, index) => {
                        const id = `${group}-${index}`;
                        return (
                            <label key={id}>
                                <input type="checkbox" checked={done.includes(id)} onChange={() => toggle(id)} />
                                <svg aria-hidden viewBox="0 0 34 34" fill="none"><rect x="3" y="6" width="24" height="24" rx="7" /><path pathLength="1" d="M8 18c3 2 5 5 6 7C17 17 23 8 32 3" /></svg>
                                <span>{item}</span>
                            </label>
                        );
                    })}
                </fieldset>
            ))}
            <small>{note}</small>
        </div>
    );
}

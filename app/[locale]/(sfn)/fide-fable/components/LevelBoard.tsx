"use client";

import { useState } from "react";
import { ArrowDown, Mic, PenLine, Target } from "lucide-react";
import type { LevelKey, RouteKey } from "../copy";

const LEVELS: LevelKey[] = ["A1", "A2", "B1"];

export type BoardRoute = { key: RouteKey; oral: LevelKey; written?: LevelKey; title: string; level: string; text: string; preparation: string };

type Props = {
    routes: BoardRoute[];
    labels: { aria: string; route: string; oral: string; written: string };
    cta: string;
    ctaHref: string;
};

/**
 * Le tableau des démarches : l'escalier A1-A2-B1 en colonnes, une ligne par démarche,
 * une pastille ronde pour l'oral et une étiquette carrée pour l'écrit. La ligne choisie s'explique dessous.
 */
export function LevelBoard({ routes, labels, cta, ctaHref }: Props) {
    const [selected, setSelected] = useState<RouteKey>("naturalization");
    const route = routes.find((item) => item.key === selected) ?? routes[0];

    return (
        <div className="fg-board">
            <div className="fg-board-grid" role="group" aria-label={labels.aria}>
                <div className="fg-board-scale" aria-hidden>
                    <span>{labels.route}</span>
                    {LEVELS.map((level, i) => (
                        <b key={level} className={`is-l${i + 1}`}>
                            {level}
                        </b>
                    ))}
                </div>
                {routes.map((item) => (
                    <button key={item.key} type="button" className="fg-board-row" aria-pressed={item.key === selected} onClick={() => setSelected(item.key)}>
                        <span className="fg-board-name">{item.title}</span>
                        {LEVELS.map((level) => (
                            <span key={level} className="fg-board-cell">
                                {item.oral === level && (
                                    <span className="fg-chip is-oral">
                                        <Mic size={14} aria-hidden />
                                        {labels.oral}
                                        <span className="fg-sr"> {level}</span>
                                    </span>
                                )}
                                {item.written === level && (
                                    <span className="fg-chip is-written">
                                        <PenLine size={14} aria-hidden />
                                        {labels.written}
                                        <span className="fg-sr"> {level}</span>
                                    </span>
                                )}
                            </span>
                        ))}
                    </button>
                ))}
            </div>

            <div className="fg-board-detail" aria-live="polite">
                <p className="fg-board-level" key={route.key}>
                    <small>{route.title}</small>
                    <b>{route.level}</b>
                </p>
                <div>
                    <p>{route.text}</p>
                    <p className="fg-board-prep">
                        <Target size={18} aria-hidden />
                        {route.preparation}
                    </p>
                    <a className="fg-link" href={ctaHref}>
                        {cta}
                        <ArrowDown size={17} aria-hidden />
                    </a>
                </div>
            </div>
        </div>
    );
}

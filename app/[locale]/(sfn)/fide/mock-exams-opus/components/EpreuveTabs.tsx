"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import type { OpusCopy } from "../copy";
import { ListeningDemo } from "./demos/ListeningDemo";
import { ReadingDemo } from "./demos/ReadingDemo";
import { SpeakingDemo } from "./demos/SpeakingDemo";

const TABS = [
    { key: "speaking", tone: "blue", art: "/images/fide/mock-exams-opus/parler-opus.webp", width: 1064, height: 677 },
    { key: "listening", tone: "mint", art: "/images/fide/dashboard/ecouter.webp", width: 800, height: 800 },
    { key: "reading", tone: "purple", art: "/images/fide/lessons/scenarios-types-fide-ecrit-a2.webp", width: 567, height: 636 },
] as const;

type Key = (typeof TABS)[number]["key"];
type Props = {
    copy: OpusCopy;
    label: string;
    inTest: string;
    inApp: string;
    cards: Record<Key, { title: string; testText: string; appText: string }>;
};

/** Les trois épreuves : ce qui se passe au vrai test, dans l'app, et une question à essayer. */
export function EpreuveTabs({ copy, label, inTest, inApp, cards }: Props) {
    const [active, setActive] = useState<Key>("speaking");
    const buttons = useRef<Partial<Record<Key, HTMLButtonElement | null>>>({});

    const onKeyDown = (event: KeyboardEvent) => {
        const index = TABS.findIndex((tab) => tab.key === active);
        const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        const next = TABS[(target + TABS.length) % TABS.length].key;
        setActive(next);
        buttons.current[next]?.focus();
    };

    return (
        <div className="mxo-epreuves">
            <div className="mxo-tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        ref={(node) => {
                            buttons.current[tab.key] = node;
                        }}
                        type="button"
                        role="tab"
                        id={`mxo-tab-${tab.key}`}
                        aria-controls={`mxo-panel-${tab.key}`}
                        aria-selected={active === tab.key}
                        tabIndex={active === tab.key ? 0 : -1}
                        className={`mxo-tab is-${tab.tone}`}
                        onClick={() => setActive(tab.key)}
                    >
                        <span>{cards[tab.key].title}</span>
                        <Image src={tab.art} alt="" width={tab.width} height={tab.height} sizes="200px" />
                    </button>
                ))}
            </div>

            {TABS.map((tab) => {
                const Demo = { speaking: SpeakingDemo, listening: ListeningDemo, reading: ReadingDemo }[tab.key];
                return (
                    <div key={tab.key} role="tabpanel" id={`mxo-panel-${tab.key}`} aria-labelledby={`mxo-tab-${tab.key}`} hidden={active !== tab.key} className={`mxo-panel is-${tab.tone}`}>
                        <div className="mxo-compare">
                            <div>
                                <h3>{inTest}</h3>
                                <p>{cards[tab.key].testText}</p>
                            </div>
                            <ArrowRight aria-hidden size={28} />
                            <div>
                                <h3>{inApp}</h3>
                                <p>{cards[tab.key].appText}</p>
                            </div>
                        </div>
                        <div className="mxo-try">
                            <b>{copy.tryIt}</b>
                            <span>{copy.demo.note}</span>
                        </div>
                        {active === tab.key ? <Demo copy={copy.demo} /> : null}
                    </div>
                );
            })}
        </div>
    );
}

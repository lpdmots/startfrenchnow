"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Headphones, Mic, NotebookPen, Expand, X } from "lucide-react";

type Phase = { title: string; test: string; app: string; src: string; alt: string };
const icons = [Mic, Headphones, NotebookPen];

export function ExamPreview({ phases, testLabel, appLabel, fr }: { phases: Phase[]; testLabel: string; appLabel: string; fr: boolean }) {
    const [active, setActive] = useState(0);
    const dialog = useRef<HTMLDialogElement>(null);
    const phase = phases[active];
    return (
        <div className="mx-preview" data-phase={active}>
            <div className="mx-choices" role="group" aria-label={fr ? "Les épreuves" : "Exam sections"}>
                {phases.map(({ title }, i) => {
                    const Icon = icons[i];
                    return (
                        <button key={title} aria-pressed={i === active} onClick={() => setActive(i)}>
                            <Icon size={21} />
                            {title}
                        </button>
                    );
                })}
            </div>
            <div className="mx-example" aria-live="polite">
                <div>
                    <h3>{testLabel}</h3>
                    <p>{phase.test}</p>
                    <h3>
                        <mark>{appLabel}</mark>
                    </h3>
                    <p>{phase.app}</p>
                </div>
                <button key={phase.src} onClick={() => dialog.current?.showModal()} aria-label={fr ? "Agrandir la capture" : "Enlarge screenshot"}>
                    <Image src={phase.src} alt={phase.alt} width={1100} height={600} sizes="(max-width: 760px) 90vw, 610px" />
                    <span>
                        <Expand size={18} />
                    </span>
                </button>
            </div>
            <dialog
                ref={dialog}
                aria-label={phase.title}
                onClick={(e) => {
                    if (e.target === e.currentTarget) dialog.current?.close();
                }}
            >
                <button onClick={() => dialog.current?.close()} aria-label={fr ? "Fermer" : "Close"}>
                    <X />
                </button>
                <Image src={phase.src} alt={phase.alt} width={1600} height={900} sizes="95vw" />
            </dialog>
        </div>
    );
}

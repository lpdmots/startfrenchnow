"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Check, Play, Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { fill, type PackCopy } from "../copy";
import type { PackModule } from "../data";
import { Title, VISITOR_VIEW } from "./ui";

/** Le mur des thèmes : une illustration par module, ses leçons à côté. */
export function Programme({ copy, modules, lessons, beginner }: { copy: PackCopy["programme"]; modules: PackModule[]; lessons: number; beginner: number }) {
    const { data: session } = useSession();
    const hasPack = !VISITOR_VIEW && !!session?.user?.permissions?.some((p) => p.referenceKey === "pack_fide");
    const [selected, setSelected] = useState(Math.min(2, modules.length - 1));
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const move = (event: KeyboardEvent) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (selected + step + modules.length) % modules.length;
        setSelected(next);
        tabs.current[next]?.focus();
    };
    const time = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`);

    return (
        <section id="programme" className="pfo-wrap">
            <p className="pfo-flag">{copy.inBoth}</p>
            <Title>{copy.title}</Title>
            <p className="pfo-lead">{fill(copy.lead, { modules: modules.length, lessons })}</p>
            <div className="pfo-programme">
                <div className="pfo-wall" role="tablist" aria-label={copy.pick} onKeyDown={move}>
                    {modules.map((mod, index) => (
                        <button
                            key={mod.key}
                            ref={(node) => {
                                tabs.current[index] = node;
                            }}
                            type="button"
                            role="tab"
                            id={`pfo-tab-${index}`}
                            aria-selected={index === selected}
                            aria-controls={`pfo-module-${index}`}
                            tabIndex={index === selected ? 0 : -1}
                            onClick={() => setSelected(index)}
                        >
                            <Image src={mod.art} alt="" width={200} height={200} sizes="130px" />
                            <span>{mod.title}</span>
                        </button>
                    ))}
                </div>
                <div className="pfo-module">
                    {modules.map((mod, index) => (
                        <div key={mod.key} role="tabpanel" id={`pfo-module-${index}`} aria-labelledby={`pfo-tab-${index}`} hidden={index !== selected}>
                            <h3>{mod.title}</h3>
                            <p className="pfo-muted">
                                {mod.lessons.length} {mod.lessons.length > 1 ? copy.lessons : copy.lesson}, {time(mod.minutes)}
                            </p>
                            <ul>
                                {mod.lessons.map((lesson) => {
                                    const open = lesson.free || hasPack;
                                    const row = (
                                        <>
                                            <i aria-hidden>{open ? <Play size={14} fill="currentColor" /> : lesson.premium ? <Sparkles size={16} /> : <Check size={16} strokeWidth={3} />}</i>
                                            <span>
                                                {lesson.title}
                                                <small>{lesson.minutes} min</small>
                                            </span>
                                            {lesson.free ? <em className="is-free">{copy.free}</em> : lesson.premium ? <em className="is-premium">{copy.premium}</em> : <span className="sr-only">{copy.locked}</span>}
                                        </>
                                    );
                                    return (
                                        <li key={lesson.slug} className={lesson.premium && !open ? "is-premium" : undefined}>
                                            {open ? (
                                                <Link href={`/fide/videos/${lesson.slug}`} prefetch={false} aria-label={`${copy.watch} : ${lesson.title}`}>
                                                    {row}
                                                </Link>
                                            ) : (
                                                <div>{row}</div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
            {beginner ? (
                <p className="pfo-zero">
                    <b>{fill(copy.zero)}</b> {fill(copy.zeroText, { count: beginner })}
                </p>
            ) : null}
        </section>
    );
}

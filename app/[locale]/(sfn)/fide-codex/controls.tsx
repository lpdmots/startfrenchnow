"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Download, List, Play } from "lucide-react";
import { useLocale } from "next-intl";
import styles from "./guide.module.css";

const chapters = [
    ["fide-overview", "Le test", "The test"],
    ["fide-permit", "Niveaux requis", "Required levels"],
    ["whatIsFIDE", "Épreuves", "Test sections"],
    ["fide-hub", "Préparation", "Preparation"],
    ["fide-tips", "Conseils", "Tips"],
    ["fide-guides", "Guides", "Guides"],
    ["ContactForFIDECourses", "Contact", "Contact"],
    ["FideFAQ", "FAQ", "FAQ"],
] as const;

export function Contents() {
    const fr = useLocale() === "fr";
    const [active, setActive] = useState(0);
    const [open, setOpen] = useState(false);
    const nav = useRef<HTMLElement>(null);

    useEffect(() => {
        const sections = chapters.map(([id]) => document.getElementById(id));
        const update = () => {
            let current = 0;
            sections.forEach((section, i) => {
                if (section && section.getBoundingClientRect().top <= 130) current = i;
            });
            setActive(current);
        };
        function close(event: PointerEvent) {
            if (!nav.current?.contains(event.target as Node)) setOpen(false);
        }
        update();
        window.addEventListener("scroll", update, { passive: true });
        document.addEventListener("pointerdown", close);
        return () => {
            window.removeEventListener("scroll", update);
            document.removeEventListener("pointerdown", close);
        };
    }, []);
    return (
        <nav
            ref={nav}
            className={styles.nav}
            aria-label={fr ? "Sommaire du guide" : "Guide contents"}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    setOpen(false);
                    nav.current?.querySelector("button")?.focus();
                }
            }}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
        >
            <div>
                <button type="button" aria-expanded={open} aria-controls="guide-menu" onClick={() => setOpen(!open)}>
                    <List size={19} />
                    {chapters[active][fr ? 1 : 2]}
                    <ChevronDown size={16} />
                </button>
                <div id="guide-menu" data-open={open}>
                    {chapters.map(([id, frText, enText], i) => (
                        <a key={id} href={"#" + id} aria-current={i === active ? "location" : undefined} onClick={() => setOpen(false)}>
                            {fr ? frText : enText}
                        </a>
                    ))}
                </div>
                <a href="#guide-pdf" onClick={() => setOpen(false)}>
                    <Download size={17} />
                    {fr ? "Guide PDF gratuit" : "Free PDF guide"}
                </a>
            </div>
        </nav>
    );
}

export function Video({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    const fr = useLocale() === "fr";
    const [playing, setPlaying] = useState(false);
    return (
        <div className={styles.video}>
            {playing ? (
                <iframe
                    title={title}
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                />
            ) : (
                <button type="button" onClick={() => setPlaying(true)} aria-label={(fr ? "Lire la vidéo — " : "Play video — ") + title}>
                    {children}
                    <span>
                        <Play size={28} fill="currentColor" />
                    </span>
                </button>
            )}
        </div>
    );
}

type Exam = { id: string; label: string; content: ReactNode; icon: ReactNode };
export function ExamReader({ exams }: { exams: Exam[] }) {
    const fr = useLocale() === "fr";
    const [active, setActive] = useState(0);
    useEffect(() => {
        const sync = () => {
            const index = exams.findIndex(({ id }) => window.location.hash === "#" + id);
            if (index >= 0) setActive(index);
        };
        sync();
        window.addEventListener("hashchange", sync);
        return () => window.removeEventListener("hashchange", sync);
    }, [exams]);
    const next = exams[active + 1];
    return (
        <div className={styles.reader} data-part={active}>
            {exams.map(({ id }) => (
                <span className={styles.anchor} key={id} id={id} />
            ))}
            <nav aria-label={fr ? "Choisir une épreuve" : "Choose a section"}>
                {exams.map(({ id, label, icon }, i) => (
                    <a key={id} href={"#" + id} aria-current={active === i ? "step" : undefined}>
                        {icon}
                        {label}
                    </a>
                ))}
            </nav>
            <div key={exams[active].id}>
                {exams[active].content}
                <footer>
                    <span>0{active + 1} / 03</span>
                    <a href={next ? "#" + next.id : "#fide-hub"}>
                        {next ? next.label : fr ? "Choisir ma préparation" : "Choose my prep"}
                        <ArrowRight size={18} />
                    </a>
                </footer>
            </div>
        </div>
    );
}

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import { StickyCol } from "./[slug]/components/StickyCol";
import { LessonSommaire } from "./[slug]/components/LessonSommaire";
import "./lessonLayout.css";

type Props = {
    children: React.ReactNode;
    initialCollapsed: boolean;
    fidePackSommaire: FidePackSommaire;
    hasPack: boolean;
};

export function LessonLayout({ children, initialCollapsed, fidePackSommaire, hasPack }: Props) {
    const [collapsed, setCollapsed] = useState(initialCollapsed);
    const fr = useLocale() === "fr";
    const slug = useParams<{ slug: string }>()?.slug;
    const article = useRef<HTMLElement>(null);
    const reading = useRef<{ element: Element; top: number } | null>(null);
    const list = useRef<HTMLDivElement>(null);
    const modules = fidePackSommaire.packages.flatMap((p) => p.modules);
    const lessons = modules.reduce((n, m) => n + (hasPack ? m.posts : m.posts.filter((p) => !p.hideFromPackListingWithoutAccess)).length, 0);
    const show = fr ? "Afficher le sommaire" : "Show contents";
    const hide = fr ? "Masquer le sommaire" : "Hide contents";

    function toggle() {
        // La largeur de la vidéo change la hauteur de tout ce qui la suit.
        const main = article.current;
        if (main && window.scrollY > 0) {
            const rect = main.getBoundingClientRect();
            const element = document.elementFromPoint(rect.left + rect.width / 2, 112);
            if (element && main.contains(element)) reading.current = { element, top: element.getBoundingClientRect().top };
        }
        document.cookie = `sfn-fide-contents=${collapsed ? "open" : "closed"}; path=/; max-age=31536000; samesite=lax`;
        setCollapsed(!collapsed);
    }

    useLayoutEffect(() => {
        if (!reading.current) return;
        const { element, top } = reading.current;
        reading.current = null;
        // Suivre le passage pendant le redimensionnement, y compris si on inverse le mouvement.
        const transitions = article.current?.parentElement?.getAnimations() ?? [];
        let frame = 0;
        function keepPosition() {
            if (!element.isConnected) return;
            const delta = element.getBoundingClientRect().top - top;
            if (Math.abs(delta) >= 0.5) window.scrollBy({ top: delta, behavior: "instant" });
            if (transitions.some((animation) => animation.playState === "running")) frame = requestAnimationFrame(keepPosition);
        }
        keepPosition();
        return () => cancelAnimationFrame(frame);
    }, [collapsed]);

    useLayoutEffect(() => {
        const panel = list.current;
        if (!panel || collapsed) return;

        // Seule la liste défile. Sa hauteur varie quand la colonne devient collante :
        // ne pas recentrer à chaque défilement de la page.
        let width = 0;
        let viewportHeight = 0;
        const observer = new ResizeObserver(() => {
            if (panel.clientWidth === width && window.innerHeight === viewportHeight) return;
            width = panel.clientWidth;
            viewportHeight = window.innerHeight;
            const current = panel.querySelector<HTMLElement>('[aria-current="true"]');
            if (!width || !current) return;
            const activeModule = current.closest("details");
            if (activeModule) activeModule.open = true;

            const origin = panel.getBoundingClientRect().top - panel.scrollTop;
            const currentTop = current.getBoundingClientRect().top - origin;
            const center = currentTop - (panel.clientHeight - current.offsetHeight) / 2;
            const max = panel.scrollHeight - panel.clientHeight;
            const min = currentTop + current.offsetHeight - panel.clientHeight;

            // Choisir le début de ligne le plus proche du centre qui laisse la leçon visible.
            let best: number | undefined;
            for (const row of panel.querySelectorAll("summary, details[open] [href]")) {
                const top = row.getBoundingClientRect().top - origin;
                if (top < min || top > max || top > currentTop) continue;
                if (best === undefined || Math.abs(top - center) < Math.abs(best - center)) best = top;
            }
            panel.scrollTop = best ?? center;
        });
        observer.observe(panel);
        return () => observer.disconnect();
    }, [slug, collapsed]);

    return (
        <div className="fl-layout-container px-2 sm:px-4 md:px-12 xxl:px-24">
            <div className="fl-layout grid" data-collapsed={collapsed}>
                <main ref={article} className="min-w-0">{children}</main>
                <aside className="hidden min-w-0 lg:block" aria-label={fr ? "Sommaire" : "Contents"}>
                    <StickyCol>
                        <div className="fl-sidebar">
                            <button
                                type="button"
                                className="fl-sidebar-toggle"
                                onClick={toggle}
                                aria-label={collapsed ? show : hide}
                                title={collapsed ? show : hide}
                                aria-expanded={!collapsed}
                                aria-controls="fl-contents-list"
                            >
                                {collapsed ? <PanelRightOpen size={22} /> : <PanelRightClose size={22} />}
                            </button>
                            <div className="fl-sidebar-content" aria-hidden={collapsed}>
                                <div className="fl-sidebar-header">
                                    <b>{fr ? "Pack FIDE" : "FIDE Pack"}</b>
                                    <small>{modules.length} modules · {lessons} {fr ? "leçons" : "lessons"}</small>
                                </div>
                                <div ref={list} id="fl-contents-list">
                                    <LessonSommaire fidePackSommaire={fidePackSommaire} hasPack={hasPack} />
                                </div>
                            </div>
                        </div>
                    </StickyCol>
                </aside>
            </div>
        </div>
    );
}

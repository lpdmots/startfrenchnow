"use client";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Popover } from "react-tiny-popover";

interface DropdownProps {
    content: ReactNode;
    children: React.ReactNode;
    position?: "top" | "bottom" | "left" | "right";
    openOnClick?: boolean;
    ariaLabel?: string;
}

const DropdownMenu: React.FC<DropdownProps> = ({ content, children, position = "bottom", openOnClick = true, ariaLabel }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMouseOverPopover, setIsMouseOverPopover] = useState(false);
    const closeTimer = useRef<NodeJS.Timeout | null>(null);
    const pathname = usePathname();
    const isPortalModalOpen = () => typeof document !== "undefined" && document.body.getAttribute("data-portal-modal-open") === "true";

    // Sur téléphone, un appui envoie aussi un faux « survol » juste avant le clic : il ouvrait le menu, puis le clic le refermait aussitôt (il fallait appuyer deux fois). Le survol ne compte donc que pour une vraie souris.
    const isMouse = (event: React.PointerEvent) => event.pointerType === "mouse";

    const handleContentMouseEnter = (event: React.PointerEvent) => {
        if (!isMouse(event)) return;
        setIsMouseOverPopover(true);
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
    };

    const handleContentMouseLeave = (event: React.PointerEvent) => {
        if (!isMouse(event)) return;
        if (isPortalModalOpen()) return;
        setIsMouseOverPopover(false);
        // Retarde la fermeture
        closeTimer.current = setTimeout(() => {
            if (isPortalModalOpen()) return;
            setIsOpen(false);
        }, 200);
    };

    // NOUVELLE FONCTION pour gérer le clic/tap (utile pour les mobiles)
    const handleTriggerClick = () => {
        if (!openOnClick) {
            return;
        }
        setIsOpen((prev) => !prev); // Bascule l'état
        // Annuler le timer de fermeture s'il y en a un
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
    };

    // Gestionnaire de survol du déclencheur (pour bureau)
    const handleTriggerMouseEnter = (event: React.PointerEvent) => {
        if (!isMouse(event)) return;
        setIsOpen(true);
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
    };

    // Gestionnaire de sortie de survol du déclencheur (pour bureau)
    const handleTriggerMouseLeave = (event: React.PointerEvent) => {
        if (!isMouse(event)) return;
        if (isPortalModalOpen()) return;
        if (!isMouseOverPopover) {
            closeTimer.current = setTimeout(() => {
                if (isPortalModalOpen()) return;
                setIsOpen(false);
            }, 200);
        }
    };

    const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!openOnClick) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleTriggerClick();
        }

        if (event.key === "Escape") {
            setIsOpen(false);
        }
    };

    // On change de page : le menu se ferme (sur téléphone, il restait ouvert par-dessus la nouvelle page).
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    // Un lien du menu est choisi : on ferme tout de suite, sans attendre la nouvelle page (utile aussi pour un lien vers la même page).
    const handleContentClick = (event: React.MouseEvent) => {
        const target = event.target as Element | null;
        if (!target?.closest?.("a[href]") || target.closest('[data-keep-dropdown-open="true"]')) return;
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setIsOpen(false);
    };

    const contentWithHandlers = (
        // Les événements mouseEnter/mouseLeave restent pour permettre la transition entre le déclencheur et le contenu sur desktop
        <div onPointerEnter={handleContentMouseEnter} onPointerLeave={handleContentMouseLeave} onClick={handleContentClick}>
            {content}
        </div>
    );

    const handleClickOutside = (event?: MouseEvent | TouchEvent) => {
        if (isPortalModalOpen()) return;
        const node = (event?.target as Node | null) ?? null;
        const targetElement = node instanceof Element ? node : (node as any)?.parentElement ?? null;
        if (targetElement?.closest?.('[data-keep-dropdown-open="true"]')) {
            return;
        }
        setIsOpen(false);
    };

    return (
        <Popover
            isOpen={isOpen}
            positions={[position]}
            // Le onClickOutside gère la fermeture pour le mobile et le bureau
            onClickOutside={handleClickOutside}
            content={contentWithHandlers}
            // Le menu s'ouvre dans un calque à part : il doit passer au-dessus des barres collantes (onglets du tableau de bord FIDE)
            containerStyle={{ zIndex: "40" }}
        >
            <div
                className="cursor-pointer"
                role={openOnClick ? "button" : undefined}
                tabIndex={openOnClick ? 0 : undefined}
                aria-label={openOnClick ? ariaLabel : undefined}
                aria-haspopup={openOnClick ? "menu" : undefined}
                aria-expanded={openOnClick ? isOpen : undefined}
                onClick={handleTriggerClick} // Utiliser le clic pour basculer (mobile et bureau)
                onKeyDown={handleTriggerKeyDown}
                onPointerEnter={handleTriggerMouseEnter} // Survol à la souris seulement (bureau)
                onPointerLeave={handleTriggerMouseLeave} // Survol à la souris seulement (bureau)
            >
                {children}
            </div>
        </Popover>
    );
};

export default DropdownMenu;

"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { VISITOR_VIEW } from "./ui";

/** Achat, ou tableau de bord si l'élève a déjà le Pack (les clients actuels recevront le Premium). */
export function BuyPack({ checkout, label, owned, soon, tone }: { checkout: string | null; label: string; owned: string; soon?: string; tone: "ink" | "white" }) {
    const { data: session } = useSession();
    const [asked, setAsked] = useState(false);
    const hasPack = !VISITOR_VIEW && !!session?.user?.permissions?.some((p) => p.referenceKey === "pack_fide");
    const className = `pfo-button is-${tone}`;
    if (hasPack || checkout)
        return (
            <Link href={hasPack ? "/fide/dashboard" : checkout!} className={className}>
                {hasPack ? owned : label}
                <ArrowRight aria-hidden size={20} />
            </Link>
        );
    return (
        <>
            <button type="button" className={className} onClick={() => setAsked(true)}>
                {label}
                <ArrowRight aria-hidden size={20} />
            </button>
            <span role="status" className="pfo-soon">
                {asked ? soon : null}
            </span>
        </>
    );
}

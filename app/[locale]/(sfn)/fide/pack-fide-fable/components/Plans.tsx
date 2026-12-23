"use client";

import Image from "next/image";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PackCopy } from "../copy";
import { PenCircle } from "./PenStrokes";

type Props = { copy: PackCopy["plans"]; classiquePrice: string; classiqueOld?: string; premiumPrice: string; checkoutUrl: string };

/** Les deux packs côte à côte. Le Premium est l'objet en relief de l'écran ; il annonce qu'il contient le Classique. */
export function Plans({ copy, classiquePrice, classiqueOld, premiumPrice, checkoutUrl }: Props) {
    const { data: session } = useSession();
    const hasPack = !!session?.user?.permissions?.some((p) => p.referenceKey === "pack_fide");
    // Le produit Premium n'existe pas encore : le bouton l'annonce au clic, sans lancer de paiement.
    const [soon, setSoon] = useState(false);

    return (
        <div className="pk-plans">
            <article className="pk-plan is-classique" data-pk-reveal>
                <header>
                    <span className="pk-plan-num">1</span>
                    <h3>{copy.classique.name}</h3>
                    <p>{copy.classique.for}</p>
                </header>
                <p className="pk-plan-price">
                    <b>{classiquePrice}</b>
                    {classiqueOld && <s>{classiqueOld}</s>}
                    <small>{copy.once}</small>
                </p>
                <ul className="pk-checks">
                    {copy.classique.points.map((point) => (
                        <li key={point}>
                            <Check size={15} strokeWidth={3.2} aria-hidden />
                            {point}
                        </li>
                    ))}
                </ul>
                <Image className="pk-plan-art" src="/images/fide/dashboard/reviser.webp" alt="" width={800} height={800} sizes="200px" />
                {hasPack ? (
                    <div className="pk-plan-buy">
                        <Link href="/fide/dashboard" className="pk-btn is-line is-wide">
                            {copy.classique.dashboard}
                            <ArrowRight size={19} aria-hidden />
                        </Link>
                        <small>{copy.classique.owned}</small>
                    </div>
                ) : (
                    <div className="pk-plan-buy">
                        <Link href={checkoutUrl} className="pk-btn is-line is-wide">
                            {copy.classique.cta}
                            <ArrowRight size={19} aria-hidden />
                        </Link>
                    </div>
                )}
            </article>

            <article className="pk-plan is-premium" data-pk-reveal style={{ "--pk-i": 1 } as React.CSSProperties}>
                <span className="pk-plan-badge">{copy.premium.badge}</span>
                <header>
                    <span className="pk-plan-num">2</span>
                    <h3>{copy.premium.name}</h3>
                    <p>{copy.premium.for}</p>
                </header>
                <p className="pk-plan-price">
                    <b>
                        <PenCircle stretch />
                        {premiumPrice}
                    </b>
                    <small>{copy.once}</small>
                </p>
                <p className="pk-plan-plus">
                    <Plus size={16} strokeWidth={3} aria-hidden />
                    {copy.premium.plus}
                </p>
                <ul className="pk-checks">
                    {copy.premium.points.map((point) => (
                        <li key={point}>
                            <Check size={15} strokeWidth={3.2} aria-hidden />
                            {point}
                        </li>
                    ))}
                </ul>
                <Image className="pk-plan-art" src="/images/fide/pack-fide-fable/examen-termine.webp" alt="" width={720} height={569} sizes="220px" />
                <div className="pk-plan-buy">
                    <button type="button" className="pk-btn is-dark is-wide" onClick={() => setSoon(true)}>
                        {copy.premium.cta}
                        <ArrowRight size={19} aria-hidden />
                    </button>
                    <small role="status">{soon ? copy.premium.soon : ""}</small>
                </div>
            </article>
        </div>
    );
}

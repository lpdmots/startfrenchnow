"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type CSSProperties, type PointerEvent } from "react";
import { useSession } from "next-auth/react";
import { ArrowRight, Check, ChevronRight, Minus, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getProductData, toHours } from "@/app/lib/utils";
import { getUserPurchases } from "@/app/serverActions/productActions";
import { getFidePreparationClassProducts } from "@/app/serverActions/sanityReadActions";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import type { CoursesCopy, PlanKey } from "../copy";
import { ART } from "./art";

type Shortcut = { hours: number; title: string; text: string };
type Dict = { hour: string; hours: string; purchased1: string; purchased2: string; connect: string; chooseOne: string; maxReached: string };

/** Le nom du plan dans Sanity (« fide-boost », « fide-essentials »…) donne la formule affichée. */
function planKey(name?: string): PlanKey {
    const plan = name?.trim().toLowerCase() ?? "";
    if (plan.includes("master")) return "fide-mastery";
    if (plan.includes("essential")) return "fide-essentials";
    return "fide-boost";
}

const chf = (value: number) => `CHF ${value}.-`;

/**
 * Le choix des heures : une tuile par heure à la place du curseur. Les tuiles se remplissent,
 * la formule et le prix suivent. Les prix viennent du produit « Fide Preparation Class », comme sur la page actuelle.
 */
export function HoursBoard({ copy, dict, shortcuts, callbackPath }: { copy: CoursesCopy["pricing"]; dict: Dict; shortcuts: Shortcut[]; callbackPath: string }) {
    const { data: session } = useSession();
    const userId = session?.user?._id;
    const [quantity, setQuantity] = useState(6);
    const [purchased, setPurchased] = useState<number | null>(null);
    const [product, setProduct] = useState<ProductFetch | null>(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const hours = userId ? toHours((await getUserPurchases(userId, "Fide Preparation Class"))?.totalPurchasedMinutes || 0) : 0;
            if (!cancelled) setPurchased(hours);
        })();
        return () => {
            cancelled = true;
        };
    }, [userId]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const products = await getFidePreparationClassProducts();
            // Le produit à quantité libre, pas le forfait fixe de 6 heures.
            const flexible = products.find((candidate) => (candidate?.maxQuantity || 0) > 1 || (candidate?.pricingDetails || []).some((detail) => (detail?.plans || []).length > 1));
            if (!cancelled) setProduct(flexible || products[0] || null);
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const ready = Boolean(product) && purchased !== null;
    const max = Math.max(0, (product?.maxQuantity ?? 20) - (purchased ?? 0));
    const min = max === 0 ? 0 : Math.min(Math.max(product?.minQuantity ?? 1, 1), max);
    const hours = Math.min(Math.max(quantity, min), max);

    // Une ligne de prix par heure possible : elle donne la couleur de chaque tuile et les paliers sous le tableau.
    const scale = useMemo(() => {
        if (!product || purchased === null) return [];
        return Array.from({ length: max }, (_, index) => {
            try {
                const pricing = getProductData(product, index + 1, purchased, "CHF");
                return { plan: planKey(pricing.planName), pricing };
            } catch {
                return null;
            }
        });
    }, [product, purchased, max]);

    const tiers = useMemo(() => {
        const list: { plan: PlanKey; start: number; count: number; unitPrice: number }[] = [];
        scale.forEach((step, index) => {
            if (!step) return;
            const last = list[list.length - 1];
            if (last && last.plan === step.plan && last.unitPrice === step.pricing.unitPrice) last.count += 1;
            else list.push({ plan: step.plan, start: index + 1, count: 1, unitPrice: step.pricing.unitPrice });
        });
        return list;
    }, [scale]);

    const current = hours > 0 ? scale[hours - 1] : null;
    const plan: PlanKey = current?.plan ?? "fide-boost";
    const planCopy = copy.plans[plan];
    const art = ART.plans[plan];
    const pricing = current?.pricing;
    const saving = pricing ? pricing.initialAmount - pricing.amount : 0;
    const slug = product?.slug?.current;
    const unit = (count: number) => (count > 1 ? dict.hours : dict.hour);
    const buy = planCopy.buy[hours > 1 ? 1 : 0].replace("{quantity}", String(hours));
    // Toucher ou glisser sur les tuiles : la position du doigt donne le nombre d'heures.
    const pick = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const value = Math.ceil(((event.clientX - box.left) / box.width) * max);
        setQuantity(Math.min(Math.max(value, min), max));
    };

    return (
        <div className="pc-hours" data-plan={plan} data-ready={ready ? "" : undefined}>
            <div className="pc-shortcuts" role="group" aria-label={copy.shortcuts}>
                {shortcuts.map((shortcut) => (
                    <button key={shortcut.hours} type="button" aria-pressed={ready && hours === shortcut.hours} disabled={ready && shortcut.hours > max} onClick={() => setQuantity(shortcut.hours)}>
                        <b>
                            {shortcut.hours}&nbsp;{copy.hoursUnit}
                        </b>
                        <span>
                            <strong>{shortcut.title}</strong>
                            <small>{shortcut.text}</small>
                        </span>
                    </button>
                ))}
            </div>

            <div className="pc-count">
                <button type="button" onClick={() => setQuantity(hours - 1)} disabled={hours <= min} aria-label={copy.less}>
                    <Minus size={22} aria-hidden />
                </button>
                <p aria-live="polite">
                    <b>{hours}</b> {unit(hours)}
                </p>
                <button type="button" onClick={() => setQuantity(hours + 1)} disabled={hours >= max} aria-label={copy.more}>
                    <Plus size={22} aria-hidden />
                </button>
            </div>

            {max > 0 && (
                <div className="pc-tiles" style={{ "--pc-n": max } as CSSProperties}>
                    <div
                        className="pc-tiles-row"
                        onPointerDown={(event) => {
                            event.currentTarget.setPointerCapture(event.pointerId);
                            pick(event);
                        }}
                        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && pick(event)}
                    >
                        {Array.from({ length: max }, (_, index) => (
                            <i key={index} data-plan={scale[index]?.plan} data-on={index < hours ? "" : undefined} data-last={index === hours - 1 ? "" : undefined} style={{ "--pc-i": index } as CSSProperties}>
                                {index + 1}
                            </i>
                        ))}
                        {/* Le vrai curseur, invisible : il sert au clavier et aux lecteurs d'écran. */}
                        <input
                            type="range"
                            min={min}
                            max={max}
                            step={1}
                            value={hours}
                            onChange={(event) => setQuantity(Number(event.target.value))}
                            aria-label={copy.slider}
                            aria-valuetext={`${hours} ${unit(hours)}`}
                        />
                    </div>
                    {tiers.length > 0 && (
                        <ol className="pc-tiers">
                            {tiers.map((tier) => (
                                <li key={tier.start} data-plan={tier.plan} data-on={tier.plan === plan && hours >= tier.start && hours < tier.start + tier.count ? "" : undefined} style={{ gridColumn: `${tier.start} / span ${tier.count}` }}>
                                    <b>{copy.plans[tier.plan].name}</b>
                                    <span>
                                        {chf(tier.unitPrice)}/{dict.hour}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
                </div>
            )}

            <div className="pc-offer">
                <div className="pc-offer-main">
                    <Image key={plan} className="pc-offer-art" src={art.src} width={art.width} height={art.height} alt="" sizes="220px" />
                    <h3>{planCopy.name}</h3>
                    <p className="pc-offer-text">{planCopy.description.map((part, index) => (index % 2 ? <b key={index}>{part}</b> : part))}</p>
                    {pricing ? (
                        <>
                            <p className="pc-price">
                                <b>{chf(pricing.unitPrice)}</b> {copy.perHour}
                            </p>
                            <p className="pc-total">
                                {copy.total} : {hours} {unit(hours)} · <b>{chf(pricing.amount)}</b>
                                {saving > 0 && (
                                    <>
                                        {" "}
                                        <s>{chf(pricing.initialAmount)}</s>
                                        <em>
                                            {copy.saving} {chf(saving)}
                                        </em>
                                    </>
                                )}
                            </p>
                        </>
                    ) : (
                        <p className="pc-price is-waiting">{ready ? dict.maxReached : copy.loading}</p>
                    )}
                    {pricing && slug && hours >= 1 ? (
                        <Link className="pc-btn is-main is-wide" href={`/checkout/${slug}?quantity=${hours}&callbackUrl=${encodeURIComponent(callbackPath)}`}>
                            <span>
                                {buy} <span className="pc-nowrap">{chf(pricing.amount)}</span>
                            </span>
                            <ArrowRight size={20} aria-hidden />
                        </Link>
                    ) : (
                        <span className="pc-btn is-main is-wide" aria-disabled="true">
                            {ready && max === 0 ? dict.maxReached : ready ? dict.chooseOne : copy.loading}
                        </span>
                    )}
                    <p className="pc-offer-note">
                        {purchased ? (
                            <>
                                {dict.purchased1}
                                <b>
                                    {purchased} {unit(purchased)}
                                </b>
                                {dict.purchased2}.
                            </>
                        ) : session ? null : (
                            <>
                                {copy.already}{" "}
                                <Link className="pc-link" href={`/auth/signIn?callbackUrl=${encodeURIComponent(callbackPath)}`}>
                                    {dict.connect}
                                </Link>
                                .
                            </>
                        )}
                    </p>
                </div>
                <div className="pc-offer-list">
                    <h4>{planCopy.whatYouGet}</h4>
                    <ul>
                        {planCopy.features.map((feature) => (
                            <li key={feature}>
                                <Check size={18} aria-hidden />
                                {feature}
                            </li>
                        ))}
                    </ul>
                    <h4>{planCopy.extrasTitle}</h4>
                    <ul className="is-extras">
                        {planCopy.extras.map((extra) => (
                            <li key={extra}>
                                <ChevronRight size={18} aria-hidden />
                                {extra}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getProductData, toHours } from "@/app/lib/utils";
import { getUserPurchases } from "@/app/serverActions/productActions";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import { put, type Copy } from "../copy";

export type Student = { id: string; name: string; avatar: ReactNode; lessons: number; from?: string; to?: string; score?: number };
type Tier = keyof Copy["offers"];

const tierOf = (plan?: string): Tier => {
    const name = plan?.toLowerCase() ?? "";
    return name.includes("master") ? "mastery" : name.includes("essential") ? "essentials" : "boost";
};

/** Une case = une heure de cours. Le calcul du prix est celui du site (getProductData). */
export function Hours({
    product,
    students,
    copy,
    offers,
    labels,
    callbackPath,
}: {
    product: ProductFetch;
    students: Student[];
    copy: Copy["hours"];
    offers: Copy["offers"];
    labels: { hour: string; hours: string; bought: string; full: string };
    callbackPath: string;
}) {
    const { data: session } = useSession();
    const userId = session?.user._id;
    const [bought, setBought] = useState(0);
    const [wanted, setWanted] = useState(7);

    useEffect(() => {
        let active = true;
        (async () => {
            const purchases = userId ? await getUserPurchases(userId, "Fide Preparation Class") : undefined;
            if (active) setBought(toHours(purchases?.totalPurchasedMinutes || 0));
        })();
        return () => {
            active = false;
        };
    }, [userId]);

    const min = Math.max(product.minQuantity ?? 1, 1);
    const max = Math.max(0, (product.maxQuantity ?? 25) - bought);
    const quantity = Math.min(Math.max(wanted, min), Math.max(max, min));
    const cells = useMemo(
        () =>
            Array.from({ length: max }, (_, index) => {
                const price = getProductData(product, index + 1, bought, "CHF");
                return { hour: index + 1, tier: tierOf(price.planName), price };
            }),
        [product, bought, max],
    );
    // Les formules, dans l'ordre : chacune commence à sa première heure.
    const tiers = cells.filter((cell, index) => cell.tier !== cells[index - 1]?.tier).map((cell) => ({ tier: cell.tier, first: cell.hour, last: cells.findLast(({ tier }) => tier === cell.tier)!.hour }));
    const current = cells[quantity - 1];
    if (!current || max < min) return <p className="cpo-hours-empty">{labels.full}</p>;

    const { tier, price } = current;
    const offer = offers[tier];
    const saved = Math.round(price.initialAmount - price.amount);
    const hours = (n: number) => `${n}\u00a0${n > 1 ? labels.hours : labels.hour}`;
    const near = [...students].sort((a, b) => Math.abs(a.lessons - quantity) - Math.abs(b.lessons - quantity) || (b.score ?? 0) - (a.score ?? 0)).slice(0, 3);

    return (
        <div className={`cpo-hours is-${tier}`}>
            <div className="cpo-tiers">
                {tiers.map(({ tier: key, first, last }) => (
                    <button key={key} type="button" className={`is-${key}`} aria-pressed={key === tier} onClick={() => setWanted(Math.min(Math.max(first, Math.round((first + last) / 2)), last))}>
                        <b>{offers[key].name}</b>
                        <span>{first === last ? hours(first) : `${first}–${hours(last)}`}</span>
                    </button>
                ))}
            </div>
            <div className="cpo-picker">
                <button type="button" onClick={() => setWanted(quantity - 1)} disabled={quantity <= min} aria-label={copy.less}>
                    <Minus aria-hidden size={24} strokeWidth={3} />
                </button>
                <div className="cpo-cells" style={{ ["--n" as string]: max }}>
                    <input type="range" min={min} max={max} value={quantity} onChange={(event) => setWanted(Number(event.target.value))} aria-label={copy.legend} aria-valuetext={`${hours(quantity)}, ${price.amount} CHF`} />
                    {cells.map((cell) => (
                        <i key={cell.hour} aria-hidden data-on={cell.hour <= quantity || undefined} data-last={cell.hour === quantity || undefined}>
                            {cell.hour}
                        </i>
                    ))}
                </div>
                <button type="button" onClick={() => setWanted(quantity + 1)} disabled={quantity >= max} aria-label={copy.more}>
                    <Plus aria-hidden size={24} strokeWidth={3} />
                </button>
            </div>
            {bought ? <p className="cpo-hours-note">{labels.bought.replace("{n}", hours(bought))}</p> : null}

            <div className="cpo-sheet">
                <div className="cpo-sheet-main">
                    <p className="cpo-sheet-hours" aria-live="polite">
                        {hours(quantity)}
                    </p>
                    <p className="cpo-sheet-text">{offer.text}</p>
                    <p className="cpo-sheet-price">
                        <b>{price.amount} CHF</b>
                        <span>
                            {price.unitPrice} CHF {copy.perHour}
                        </span>
                        {saved > 0 ? <em>{put(copy.save, { n: saved })}</em> : null}
                    </p>
                    <Link href={`/checkout/${product.slug.current}?quantity=${quantity}&callbackUrl=${encodeURIComponent(callbackPath)}`} className="cpo-button is-ink">
                        {put(copy.buy, { n: hours(quantity) })}
                        <ArrowRight aria-hidden size={20} />
                    </Link>
                </div>
                <div className="cpo-sheet-goals">
                    <h3>{offer.goals}</h3>
                    <ul>
                        {offer.features.map((feature) => (
                            <li key={feature}>
                                <Check aria-hidden size={20} strokeWidth={3} />
                                {feature}
                            </li>
                        ))}
                    </ul>
                    <h3>{offer.extrasTitle}</h3>
                    <ul>
                        {offer.extras.map((extra) => (
                            <li key={extra}>
                                <Plus aria-hidden size={20} strokeWidth={3} />
                                {extra}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="cpo-near">
                    <h3>{copy.near}</h3>
                    <ul>
                        {near.map((student) => (
                            <li key={student.id}>
                                {student.avatar}
                                <p>
                                    <b>{student.name}</b>
                                    <span>
                                        {student.lessons} {copy.lessons} · {student.from && student.from !== student.to ? `${student.from} → ` : ""}
                                        {student.to}
                                    </span>
                                </p>
                            </li>
                        ))}
                    </ul>
                    <p>{copy.nearNote}</p>
                </div>
            </div>
        </div>
    );
}

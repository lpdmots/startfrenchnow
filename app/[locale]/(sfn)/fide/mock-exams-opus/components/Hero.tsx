import Image from "next/image";
import { useTranslations } from "next-intl";
import { Bot, Check, Clock3, MessageCircle, Target } from "lucide-react";
import { priceNumber, type MockExamPrice } from "../examPriceProps";
import type { OpusCopy } from "../copy";
import { BuyButton, Circled } from "./ui";

const BENEFITS = [
    { key: "format", Icon: Clock3, tone: "blue" },
    { key: "score", Icon: Bot, tone: "mint" },
    { key: "level", Icon: Target, tone: "pink" },
    { key: "expert", Icon: MessageCircle, tone: "purple" },
] as const;

export function Hero({ price, copy }: { price: MockExamPrice; copy: OpusCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Hero");
    const hasOffer = price.discountPercent > 0;

    return (
        <>
            <section className="mxo-hero">
                <div className="mxo-wrap mxo-hero-grid">
                    <div className="mxo-hero-text">
                        <p className="mxo-hero-eyebrow">{copy.eyebrow}</p>
                        <h1>
                            {copy.heroTitle[0]} <mark>{copy.heroTitle[1]}</mark>
                        </h1>
                        <p className="mxo-hero-lead">{t("subtitle")}</p>
                        <div className="mxo-hero-buy">
                            <p className="mxo-price">
                                {priceNumber(price.amount)} <small>CHF</small>
                                {hasOffer ? (
                                    <span className="mxo-price-old">
                                        {t("oldPricePrefix")} <s>{priceNumber(price.regularAmount)} CHF</s>
                                    </span>
                                ) : null}
                            </p>
                            <BuyButton
                                labels={{
                                    cta: t("cta"),
                                    ctaUseCredit: t("ctaUseCredit"),
                                    ctaDisabled: t("ctaDisabled"),
                                    disabledHasCredit: t("disabled.hasCredit"),
                                    disabledNoTemplates: t("disabled.noTemplates"),
                                }}
                            />
                        </div>
                    </div>

                    <div className="mxo-result">
                        <Image src="/images/fide/mock-exams-opus/hero-opus.webp" alt={t("imageAlt")} width={1582} height={1179} sizes="(min-width: 992px) 400px, 62vw" priority className="mxo-result-art" />
                        <div className="mxo-sheet">
                            <p className="mxo-sheet-tag">{copy.sample}</p>
                            <div className="mxo-grades">
                                <div className="is-reached">
                                    <Circled className="is-big" label={copy.level}>
                                        B1
                                    </Circled>
                                    <p>
                                        <b>{copy.oral}</b>
                                        <span>
                                            <Check aria-hidden size={18} strokeWidth={3} />
                                            {copy.reached}
                                        </span>
                                    </p>
                                </div>
                                <div className="is-almost">
                                    <Circled className="is-big" label={copy.level}>
                                        A2
                                    </Circled>
                                    <p>
                                        <b>{copy.written}</b>
                                        <span>
                                            <Target aria-hidden size={18} strokeWidth={2.5} />
                                            {copy.almost}
                                        </span>
                                    </p>
                                </div>
                            </div>
                            <div className="mxo-plan">
                                <b>{copy.priority}</b>
                                <ol>
                                    {copy.priorities.map((label, index) => (
                                        <li key={label}>
                                            <i aria-hidden>{index + 1}</i>
                                            {label}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <ul className="mxo-wrap mxo-benefits">
                {BENEFITS.map(({ key, Icon, tone }) => (
                    <li key={key}>
                        <span className={`mxo-tile is-${tone}`}>
                            <Icon aria-hidden size={24} />
                        </span>
                        <div>
                            <h2>{t(`cards.${key}.title`)}</h2>
                            <p>{t(`cards.${key}.text`)}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { priceNumber, type MockExamPrice, withPrice } from "../examPriceProps";
import type { OpusCopy } from "../copy";
import { BuyButton, richTitle } from "./ui";

/** Le billet d'entrée à l'examen. Sans réduction en cours, on ne parle ni d'« offre découverte » ni de prix réduit. */
export function Offer({ price, copy }: { price: MockExamPrice; copy: OpusCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Offer");
    const hasOffer = price.discountPercent > 0;
    return (
        <section id="offer" className="mxo-section">
            <div className="mxo-wrap mxo-offer">
                <div className="mxo-offer-head">
                    <div>
                        <h2 className="mxo-h2">
                            {hasOffer ? (
                                t.rich("title", richTitle)
                            ) : (
                                <>
                                    {copy.noOfferTitle[0]} <mark>{copy.noOfferTitle[1]}</mark>
                                </>
                            )}
                        </h2>
                        <p className="mxo-lead">{hasOffer ? t("subtitle") : copy.noOfferSubtitle}</p>
                    </div>
                    <Image src="/images/fide/mock-exams-opus/offre-opus.webp" alt="" width={1184} height={757} sizes="(min-width: 768px) 340px, 230px" />
                </div>
                <div className="mxo-ticket">
                    <div className="mxo-ticket-main">
                        <h3>{hasOffer ? t("main.title") : copy.noOfferCard}</h3>
                        <ul className="mxo-checks">
                            {(["exam", "resources", "feedback"] as const).map((key) => (
                                <li key={key}>
                                    <i aria-hidden>
                                        <Check size={16} strokeWidth={3} />
                                    </i>
                                    {t(`main.bullets.${key}`)}
                                </li>
                            ))}
                        </ul>
                        <p className="mxo-muted">
                            {t("reassurance.payment")}. {t("reassurance.support")}.
                        </p>
                    </div>
                    <div className="mxo-ticket-stub">
                        {hasOffer ? <p className="mxo-ticket-badge">{t("main.offerBadge", { percent: price.discountPercent })}</p> : null}
                        <p className="mxo-price">
                            {priceNumber(price.amount)} <small>CHF</small>
                            {hasOffer ? (
                                <span className="mxo-price-old">
                                    {t("main.oldPricePrefix")} <s>{priceNumber(price.regularAmount)} CHF</s>
                                </span>
                            ) : null}
                        </p>
                        <BuyButton
                            labels={{
                                cta: withPrice(t("main.cta"), price.amount),
                                ctaUseCredit: t("main.ctaUseCredit"),
                                ctaDisabled: t("main.ctaDisabled"),
                                disabledHasCredit: t("disabled.hasCredit"),
                                disabledNoTemplates: t("disabled.noTemplates"),
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

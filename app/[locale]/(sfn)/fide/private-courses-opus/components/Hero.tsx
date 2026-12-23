import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import type { Copy } from "../copy";
import { plain, Struck } from "./Pen";

const BENEFITS = ["plan", "scenarios", "feedback", "flexible"] as const;

/** La phrase de l'élève, corrigée par le prof : un mot en moins, et elle devient juste. */
export async function Hero({ copy }: { copy: Copy["hero"] }) {
    const t = await getTranslations("Fide.PrivateCoursesHero");
    const teacher = await getTranslations("Fide.Formateur");
    return (
        <section className="cpo-hero">
            <div className="cpo-field">
                <div className="cpo-wrap">
                    <div className="cpo-hero-text">
                        <p className="cpo-phrase">
                            <span className="sr-only">
                                {copy.before} {copy.after}
                            </span>
                            <span aria-hidden>
                                {copy.before}
                                <br />
                                <Struck>{copy.wrong}</Struck> <span className="cpo-ready">{copy.after}</span>
                            </span>
                        </p>
                        <h1>{plain(t.raw("title.full"))}</h1>
                        <p className="cpo-hero-lead">{t("subtitle")}</p>
                        <div className="cpo-hero-actions">
                            <a href="#plans" className="cpo-button is-ink">
                                {t("ctaPrimary")}
                                <ArrowDown aria-hidden size={20} />
                            </a>
                            <BookFirstMeeting label={t("ctaSecondary")} className="cpo-meet is-light" />
                        </div>
                    </div>
                    <figure>
                        <Image src="/images/fide/private-courses-opus/yohann.webp" alt="" width={1100} height={1100} sizes="(min-width: 1000px) 620px, 90vw" priority />
                        <figcaption>
                            <b>{teacher("formateurName")}</b>
                            {copy.role}
                        </figcaption>
                    </figure>
                </div>
            </div>
            <div className="cpo-wrap">
                <ul className="cpo-benefits">
                    {BENEFITS.map((key) => (
                        <li key={key}>
                            <b>{t(`cards.${key}.title`)}</b>
                            <span>{t(`cards.${key}.text`)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

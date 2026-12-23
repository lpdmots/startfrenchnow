import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import type { Copy } from "../copy";
import { Circled, marked, plain } from "./Pen";

const SHARED = ["FIDE_Expertise", "Personalized_Preparation"] as const;
const ONLY_US = ["Flexible_Scheduling", "Latest_Scenarios", "Self_Study_Platform", "Continuous_Support"] as const;

// La règle des prix va de 40 à 130 CHF, une graduation tous les 5 CHF. Les montants sont ceux du comparatif du site (Fide.Formateur.ComparativeTabel).
const at = (price: number) => `${((price - 40) / 90) * 100}%`;

export async function Why({ copy }: { copy: Copy["why"] }) {
    const t = await getTranslations("Fide.Formateur");
    const text = (key: string) => plain(t.raw(key)).replace("98%", copy.rate);
    return (
        <section className="cpo-section cpo-why">
            <div className="cpo-wrap">
                <div className="cpo-why-head">
                    <h2>{marked(t.raw("title"))}</h2>
                    <Image src="/images/fide/dashboard/cours-prives.webp" alt="" width={800} height={571} sizes="(min-width: 900px) 480px, 80vw" />
                </div>
                <ul className="cpo-facts">
                    <li>
                        <b>
                            16 <small>{copy.years}</small>
                        </b>
                        <span>{text("competences.description3")}</span>
                    </li>
                    <li>
                        <b>
                            8 <small>{copy.years}</small>
                        </b>
                        <span>{text("competences.description1")}</span>
                    </li>
                    <li>
                        <b>
                            <Circled>{copy.rate}</Circled>
                        </b>
                        <span>{text("competences.description2")}</span>
                    </li>
                    <li>
                        <b>60&nbsp;000</b>
                        <a href="https://www.udemy.com/user/yohann-coussot/" target="_blank" rel="noreferrer">
                            {text("competences.description4")}
                            <ArrowUpRight aria-hidden size={18} />
                        </a>
                    </li>
                </ul>
                <div className="cpo-compare">
                    <h3>{text("citation")}</h3>
                    <div className="cpo-shared">
                        <h4>{copy.both}</h4>
                        <ul>
                            {SHARED.map((key) => (
                                <li key={key}>
                                    <Check aria-hidden size={20} strokeWidth={3} />
                                    {t(`ComparativeTabel.titles.${key}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="cpo-only">
                        <h4>{copy.only}</h4>
                        <ul>
                            {ONLY_US.map((key) => (
                                <li key={key}>
                                    <Check aria-hidden size={26} strokeWidth={3} />
                                    {t(`ComparativeTabel.titles.${key}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="cpo-price">
                        <h4>{copy.price}</h4>
                        <p className="sr-only">{copy.priceText}</p>
                        <div className="cpo-ruler" aria-hidden>
                            <span className="cpo-ours" style={{ left: at(65) }}>
                                <small>{copy.ours}</small>
                                <b>
                                    <i>{copy.from}</i> 65 CHF
                                </b>
                            </span>
                            <span className="cpo-theirs" style={{ left: at(90), width: `calc(${at(120)} - ${at(90)})` }}>
                                <small>{copy.others}</small>
                                <b>90–120 CHF</b>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export async function Call({ copy }: { copy: Copy["call"] }) {
    const t = await getTranslations("Fide");
    return (
        <section className="cpo-call">
            <div className="cpo-wrap">
                <div className="cpo-clock">
                    <svg aria-hidden viewBox="0 0 200 200">
                        <circle cx="100" cy="100" r="94" />
                        <path d="M100 100V6a94 94 0 0 1 94 94Z" />
                    </svg>
                    <p>
                        <b>15</b> {copy.minutes}
                    </p>
                </div>
                <div>
                    <h2>{copy.title}</h2>
                    <p>{t("ContactForFide.description")}</p>
                    <BookFirstMeeting label={t("HeroFide.buttonPrimary")} className="cpo-meet" />
                </div>
                <Image src="/images/fide/private-courses-opus/entretien.webp" alt="" width={960} height={1196} sizes="360px" />
            </div>
        </section>
    );
}

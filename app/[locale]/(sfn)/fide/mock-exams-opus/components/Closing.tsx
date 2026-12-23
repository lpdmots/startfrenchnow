import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, BadgeCheck, FileText, Layers, Plus, UserCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { mockExamFaqItemKeys } from "../../mock-exams/faqItemKeys";
import { richTitle, tidy } from "./ui";

const STRIP = [
    { key: "completeTest", Icon: Layers },
    { key: "fideFormat", Icon: BadgeCheck },
    { key: "pdfVideos", Icon: FileText },
    { key: "teacherFeedback", Icon: UserCheck },
] as const;

/** La bande qui défile. Les copies servent à la boucle : les lecteurs d'écran n'en lisent qu'une. */
export function Strip() {
    const t = useTranslations("Fide.MockExamsPage.Marquee");
    return (
        <div className="mxo-strip">
            <div>
                {[0, 1, 2, 3].map((copy) => (
                    <ul key={copy} aria-hidden={copy > 0}>
                        {STRIP.map(({ key, Icon }) => (
                            <li key={key}>
                                <Icon aria-hidden size={34} strokeWidth={2.2} />
                                {t(key)}
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}

export function Faq() {
    const t = useTranslations("Fide.MockExamsPage.Faq");
    return (
        <section id="faq" className="mxo-section">
            <div className="mxo-wrap mxo-faq">
                <div className="mxo-faq-head">
                    <h2 className="mxo-h2">{t.rich("title", richTitle)}</h2>
                    <p className="mxo-lead">{t("subtitle")}</p>
                    <Image src="/images/fide/mock-exams-opus/cours-du-soir.webp" alt="" width={480} height={480} sizes="300px" />
                </div>
                <div className="mxo-ledger">
                    {mockExamFaqItemKeys.map((key) => (
                        <details key={key}>
                            <summary>
                                {tidy(t(`items.${key}.title` as never))}
                                <Plus aria-hidden size={22} />
                            </summary>
                            <p>{tidy(t(`items.${key}.content` as never))}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Contact() {
    const t = useTranslations("Fide.ContactForFide");
    const tButton = useTranslations("Fide.HeroFide");
    return (
        <section className="mxo-wrap">
            <div className="mxo-contact">
                <Image src="/images/yoh-coussot-red.png" alt="Yohann Coussot" width={240} height={240} sizes="180px" />
                <div>
                    <h2>{t("title")}</h2>
                    <p>{t("description")}</p>
                </div>
                <BookFirstMeeting label={tButton("buttonPrimary")} className="mxo-contact-button" />
            </div>
        </section>
    );
}

export function NextSteps() {
    const t = useTranslations("Fide.MockExamsPage.NextSteps");
    const cards = [
        { key: "pack", href: "/fide/pack-fide", art: "/images/fide/dashboard/reviser.webp", width: 800, height: 800, tone: "mint" },
        { key: "private", href: "/fide/private-courses", art: "/images/fide/dashboard/cours-prives.webp", width: 800, height: 571, tone: "blue" },
    ] as const;
    return (
        <section className="mxo-section">
            <div className="mxo-wrap">
                <h2 className="mxo-h2">{t.rich("title", richTitle)}</h2>
                <p className="mxo-lead">{t("subtitle")}</p>
                <div className="mxo-next">
                    {cards.map(({ key, href, art, width, height, tone }) => (
                        <Link key={key} href={href} className={`is-${tone}`}>
                            <Image src={art} alt={t(`${key}.imageAlt`)} width={width} height={height} sizes="(min-width: 768px) 300px, 60vw" />
                            <h3>{t(`${key}.title`)}</h3>
                            <p>{t(`${key}.description`)}</p>
                            <span>
                                {t(`${key}.cta`)}
                                <i aria-hidden>
                                    <ArrowRight size={20} />
                                </i>
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

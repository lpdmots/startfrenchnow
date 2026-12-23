import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { marked, plain } from "./Pen";

const CALENDLY = "https://calendly.com/yohann-startfrenchnow/15min";
const QUESTIONS: { key: string; links?: { label: string; href: string }[] }[] = [
    { key: "audience" },
    { key: "online" },
    { key: "hours", links: [{ label: "cta", href: CALENDLY }] },
    { key: "quickBooking" },
    { key: "pack", links: [{ label: "cta", href: "/fide/pack-fide" }] },
    { key: "afterLesson" },
    {
        key: "getStarted",
        links: [
            { label: "ctaPrimary", href: CALENDLY },
            { label: "ctaSecondary", href: "#contact" },
        ],
    },
];

/** La FAQ comme une conversation : l'élève demande à droite, Yohann répond à gauche. */
export async function Faq() {
    const t = await getTranslations("Fide.PrivateCoursesFaq.items");
    const page = await getTranslations("Fide.PrivateCoursesPage");
    return (
        <section id="faq" className="cpo-section cpo-faq">
            <div className="cpo-wrap">
                <div className="cpo-faq-head">
                    <h2>{marked(page.raw("faqTitle.text"))}</h2>
                    <p className="cpo-lead">{page("faqSubtitle")}</p>
                </div>
                <div className="cpo-talk">
                    {QUESTIONS.map(({ key, links }, index) => (
                        <details key={key} open={index === 0}>
                            <summary>
                                <span>{plain(t(`${key}.title`))}</span>
                                <Plus aria-hidden size={22} strokeWidth={3} />
                            </summary>
                            <div>
                                <Image src="/images/yoh-coussot-red-small.png" alt="Yohann" width={48} height={48} />
                                <div>
                                    <p>{plain(t(`${key}.content`))}</p>
                                    {links?.map(({ label, href }) =>
                                        href.startsWith("/") ? (
                                            <Link key={href} href={href} className="cpo-link">
                                                {t(`${key}.${label}`)}
                                            </Link>
                                        ) : (
                                            <a key={href} href={href} className="cpo-link" {...(href.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer" })}>
                                                {t(`${key}.${label}`)}
                                            </a>
                                        ),
                                    )}
                                </div>
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export async function Next() {
    const t = await getTranslations("Fide.PrivateCoursesNextSteps");
    const doors = [
        { key: "pack", href: "/fide/pack-fide", art: "/images/fide/private-courses-opus/pack.webp", width: 1300, height: 857, tone: "is-purple" },
        { key: "mockExams", href: "/fide/mock-exams", art: "/images/fide/dashboard/examen-blanc.webp", width: 800, height: 571, tone: "is-gold" },
    ];
    return (
        <section className="cpo-section cpo-next">
            <div className="cpo-wrap">
                <div className="cpo-next-head">
                    <h2>{marked(t.raw("title"))}</h2>
                    <p className="cpo-lead">{t("subtitle")}</p>
                </div>
                <div className="cpo-doors">
                    {doors.map(({ key, href, art, width, height, tone }) => (
                        <Link key={key} href={href} className={tone}>
                            <span>
                                <b>{t(`${key}.title`)}</b>
                                <span>{t(`${key}.description`)}</span>
                                <em>
                                    {t(`${key}.cta`)}
                                    <ArrowRight aria-hidden size={20} />
                                </em>
                            </span>
                            <Image src={art} alt="" width={width} height={height} sizes="(min-width: 721px) 560px, 90vw" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

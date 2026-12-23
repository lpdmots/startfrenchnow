import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Clock3, Headphones, MessageCircle, Mic, NotebookPen, Plus, ScrollText, Timer } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { AskForPdf } from "../fide/components/AskForPdf";
import { getFormMessages } from "../fide/components/GetPdfBand";
import { BookFirstMeeting } from "../fide/components/BookFirstMeeting";
import { ContactFideForm } from "../fide/components/ContactFideForm";
import { FideFaq } from "../fide/components/FideFaq";
import { Contents, ExamReader, Video } from "./controls";
import { Guides } from "./guides";
import s from "./guide.module.css";

export const metadata: Metadata = { title: "Guide FIDE · Start French Now", robots: { index: false, follow: false } };
export const revalidate = 3600;

const mark = (text: ReactNode) => <em>{text}</em>;
const bold = (text: ReactNode) => <strong>{text}</strong>;
const rich = { hs1: mark, hs5: mark, hs6: mark, highlight: mark, b: bold, strong: bold, under5: bold, i: (text: ReactNode) => <i>{text}</i>, br: () => <br /> };
const parts = [
    {
        key: "speaking",
        id: "fide-oral-speaking",
        fr: "Parler",
        en: "Speaking",
        art: "lessons/exprimer-son-opinion",
        Icon: Mic,
        video: "HJ0gjYlbmAw",
        article: "2-le-test-fide-la-partie-orale-parler",
        product: "private-courses",
        group: "a2Tasks",
        rows: ["1", "2", "3"],
        paragraphs: ["p2", "p4"],
    },
    {
        key: "listening",
        id: "fide-oral-listening",
        fr: "Comprendre",
        en: "Listening",
        art: "dashboard/ecouter",
        Icon: Headphones,
        video: "q2ov3ONIszw",
        article: "3-le-test-fide-la-partie-orale-comprendre",
        product: "mock-exams",
        group: "levelFormat",
        rows: ["a1", "a2", "b1"],
        paragraphs: ["p2", "p3"],
    },
    {
        key: "readWrite",
        id: "fide-read-write",
        fr: "Lire et écrire",
        en: "Reading & writing",
        art: "lessons/scenarios-types-fide-ecrit-a2",
        Icon: NotebookPen,
        video: "aSyBOLTKkcc",
        article: "4-le-test-fide-lire-et-ecrire",
        product: "pack-fide",
        group: "structure",
        rows: ["duration", "modules", "perModule"],
        paragraphs: ["p2", "p3", "p4"],
    },
] as const;

function Hero() {
    const fr = useLocale() === "fr";
    const t = useTranslations("Fide.FidePageHero");
    return (
        <>
            <header className={s.hero} id="HeroFide">
                <div className={s.intro}>
                    <div className={s.eyebrow}>
                        <span aria-hidden="true" />
                        {fr ? "Français en Suisse" : "French in Switzerland"} <b>·</b> A1 – B1
                    </div>
                    <h1>
                        {fr ? "Le guide complet" : "Your guide to"}
                        <br />
                        {fr ? "du " : "the "}
                        <span>
                            {t("titleHighlight")}
                            <svg aria-hidden="true" viewBox="0 0 310 23" preserveAspectRatio="none">
                                <path fill="currentColor" d="M3 16Q124 -6 290 5Q308 6 307 10L295 11Q315 13 300 15Q149 9 14 22L17 19Q-6 22 3 16Z" />
                            </svg>
                        </span>
                    </h1>
                    <p>
                        {fr
                            ? "Découvrez chaque épreuve en vidéo, le niveau à viser et les conseils de Yohann pour le jour J."
                            : "Explore each part of the test on video, find the level you need and get Yohann’s tips for exam day."}
                    </p>
                    <div className={s.actions}>
                        <a className={s.cta} href="#fide-overview">
                            {t("cta.primary")}
                            <ArrowDown size={18} />
                        </a>
                        <a className={s.cta} href="#fide-hub">
                            {t("cta.secondary")}
                            <ArrowRight size={18} />
                        </a>
                    </div>
                </div>
                <Image priority unoptimized src="/images/fide/guide-codex/suisse.webp" width={1290} height={841} alt="" />
            </header>
            <section className={s.quick}>
                <div>
                    <h2>{fr ? "Les épreuves" : "Test sections"}</h2>
                    <span>
                        <Clock3 size={17} />
                        {fr ? "Oral 40 min  ·  Écrit 60 min" : "Oral 40 min  ·  Written 60 min"}
                    </span>
                </div>
                <div>
                    {parts.map((part, i) => (
                        <a key={part.id} href={"#" + part.id}>
                            <Image src={"/images/fide/" + part.art + ".webp"} alt="" width={135} height={123} />
                            <div>
                                <small>{i === 2 ? (fr ? "Partie écrite" : "Written section") : fr ? "Partie orale" : "Oral section"}</small>
                                <h3>{fr ? part.fr : part.en}</h3>
                            </div>
                            <span className={s.round}>
                                <ArrowRight size={19} />
                            </span>
                        </a>
                    ))}
                </div>
            </section>
        </>
    );
}

function Film({ id, title, cover }: { id: string; title: string; cover: string }) {
    return (
        <Video id={id} title={title}>
            <Image src={"/images/fide/guide-codex/" + cover + ".webp"} unoptimized alt="" fill />
        </Video>
    );
}

function Overview() {
    const t = useTranslations("Fide.FidePageOverview");
    const fr = useLocale() === "fr";
    return (
        <section id="fide-overview">
            <h2>{t.rich("title", rich)}</h2>
            <div className={s.split}>
                <div className={s.prose}>
                    <p>{t.rich("paragraphs.p1Text", rich)}</p>
                    <p>{t.rich("paragraphs.p2Text", rich)}</p>
                    <p>
                        {fr
                            ? "Vous pouvez par exemple parler de votre logement, des transports, de votre santé, de vos achats ou de votre travail."
                            : "Test situations cover housing, transport, health, shopping and work."}
                    </p>
                    <Link className={s.textLink} href="/blog/post/1-votre-guide-pratique-pour-reussir-le-test-fide">
                        {t("ctaGuide")}
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
                <div>
                    <Film cover="overview" id="Cc78NsVrKNY" title={t("videoTitle")} />
                    <div className={s.caption}>
                        <Image src="/images/yoh-coussot-red-small.png" alt="" width={36} height={36} />
                        {fr ? "Le test FIDE expliqué par Yohann" : "The FIDE test with Yohann"}
                    </div>
                </div>
            </div>
            <div className={s.levels}>
                {(["a1", "a2", "b1"] as const).map((level) => (
                    <div key={level}>
                        <b>{level.toUpperCase()}</b>
                        <p>{t(`levels.${level}.text`)}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Permits() {
    const locale = useLocale();
    const t = useTranslations("Fide.FidePermitPath");
    return (
        <section className={s.permit} id="fide-permit">
            <div>
                <h2>{t.rich("title", rich)}</h2>
                <p>{t("intro")}</p>
                <a
                    className={s.textLink}
                    href={`https://www.sem.admin.ch/sem/${locale}/home/integration-einbuergerung/mein-beitrag/zugewandert/sprache.html`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {t("officialSource")}
                    <ArrowUpRight size={18} />
                </a>
            </div>
            <div>
                {(["permitB", "permitC", "naturalization"] as const).map((key, i) => (
                    <details key={key} name="fide-permit" open={i === 1}>
                        <summary>
                            {t(`cards.${key}.title`)}
                            <b>{t(`cards.${key}.level`)}</b>
                            <Plus size={19} />
                        </summary>
                        <p>{t(`cards.${key}.text`)}</p>
                        <p>
                            <strong>{t(`cards.${key}.preparation`)}</strong>
                        </p>
                    </details>
                ))}
                <small>{t("caveat")}</small>
            </div>
        </section>
    );
}

function Exams() {
    const fr = useLocale() === "fr";
    const t = useTranslations("Fide.FidePageStickyExams");
    return (
        <section id="whatIsFIDE">
            <h2>
                {fr ? (
                    <>
                        Les épreuves <em>en détail</em>
                    </>
                ) : (
                    <>
                        Test sections <em>in detail</em>
                    </>
                )}
            </h2>
            <p>{t("sectionSubtitle")}</p>
            <ExamReader
                exams={parts.map(({ key, id, Icon, video, article, product, group, rows, paragraphs, ...label }) => ({
                    id,
                    label: fr ? label.fr : label.en,
                    icon: <Icon key={key} size={20} />,
                    content: (
                        <div key={id} className={s.exam}>
                            <div>
                                <Film cover={key} id={video} title={t(`${key}.videoTitle`)} />
                                <Link href={"/blog/post/" + article} className={s.textLink}>
                                    <BookOpen size={18} />
                                    {t(`${key}.ctaGuide`)}
                                    <ArrowUpRight size={17} />
                                </Link>
                            </div>
                            <div className={s.prose}>
                                <h3>{t(`${key}.title`)}</h3>
                                <p>{t.rich(`${key}.paragraphs.p1`, rich)}</p>
                                <div className={s.tasks}>
                                    <h4>{t(`${key}.${group}.title`)}</h4>
                                    <ol>
                                        {rows.map((row) => (
                                            <li key={row}>{t.rich(`${key}.${group}.items.${row}`, rich)}</li>
                                        ))}
                                    </ol>
                                </div>
                                {paragraphs.map((p) => (
                                    <p key={p}>{t.rich(`${key}.paragraphs.${p}`, rich)}</p>
                                ))}
                                <p>
                                    {t(`${key}.ctaLine.prefix`)}{" "}
                                    <Link className={s.textLink} href={"/fide/" + product}>
                                        {t(`${key}.ctaLine.linkLabel`)}
                                        <ArrowRight size={16} />
                                    </Link>
                                </p>
                            </div>
                        </div>
                    ),
                }))}
            />
        </section>
    );
}

function Pdf() {
    const t = useTranslations("Fide.WhatIsFide");
    const fr = useLocale() === "fr";
    return (
        <section className={s.pdf} id="guide-pdf">
            <div>
                <ScrollText size={32} />
            </div>
            <div>
                <h2>{t("AskForPdf.askTitelBand")}</h2>
                <p>{fr ? "Recevez le guide du test FIDE en PDF par e-mail." : "Get the FIDE test guide as a PDF by email."}</p>
            </div>
            <div>
                <AskForPdf messages={getFormMessages(t)} withLabel={false} />
            </div>
        </section>
    );
}

function Preparation() {
    const t = useTranslations("Fide.FidePageHub");
    return (
        <section id="fide-hub">
            <h2 id="plans">{t.rich("title", rich)}</h2>
            <p>{t("subtitle")}</p>
            <div className={s.plans}>
                {(
                    [
                        ["pack", "pack-fide", "reviser"],
                        ["mockExams", "mock-exams", "examen-blanc"],
                        ["private", "private-courses", "cours-prives"],
                    ] as const
                ).map(([key, path, art]) => (
                    <Link key={key} href={"/fide/" + path}>
                        <div>
                            <Image src={`/images/fide/dashboard/${art}.webp`} width={340} height={230} alt="" />
                        </div>
                        <h3>{t(`cards.${key}.title`)}</h3>
                        <p>{t(`cards.${key}.description`)}</p>
                        <span>
                            {t(`cards.${key}.cta`)}
                            <ArrowRight size={20} />
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function Tips() {
    const t = useTranslations("Fide.FidePageTips");
    return (
        <section id="fide-tips">
            <h2>{t.rich("title", rich)}</h2>
            <div className={s.split}>
                <div className={s.prose}>
                    <p>{t.rich("intro", rich)}</p>
                    {(["1", "2", "3"] as const).map((key) => (
                        <details key={key} open={key === "1"}>
                            <summary>
                                {t(`tips.${key}.label`)}
                                <Plus size={20} />
                            </summary>
                            <p>
                                {t.rich(`tips.${key}.text`, {
                                    ...rich,
                                    link: (chunks) => (
                                        <Link className={s.textLink} href="/fide/mock-exams">
                                            {chunks}
                                        </Link>
                                    ),
                                })}
                            </p>
                        </details>
                    ))}
                </div>
                <div>
                    <Film cover="tips" id="wMv-bzxLmnk" title={t("videoTitle")} />
                    <Link className={s.textLink} href="/blog/post/7-le-test-fide-conseils-et-strategies">
                        {t("ctaArticle")}
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
            </div>
            <div className={s.checklists}>
                {(["keyPoints", "examDay"] as const).map((group) => (
                    <div key={group}>
                        <h3>
                            {group === "keyPoints" ? <NotebookPen /> : <Timer />}
                            {t(`${group}.title`)}
                        </h3>
                        {(["1", "2", "3"] as const).map((key) => (
                            <label key={key}>
                                <input type="checkbox" />
                                <span>{t.rich(`${group}.items.${key}`, rich)}</span>
                            </label>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}

function Contact() {
    const t = useTranslations("Fide");
    return (
        <section id="ContactForFIDECourses" className={s.contact}>
            <div>
                <Image alt="Yohann" src="/images/yoh-coussot.png" width={90} height={90} />
                <h2>{t.rich("ContactForFideCourses.title", rich)}</h2>
                <p>{t("ContactForFide.description")}</p>
                <BookFirstMeeting label={t("HeroFide.buttonPrimary")} buttonClassName={s.cta} />
            </div>
            <div>
                <MessageCircle size={26} aria-hidden="true" />
                <ContactFideForm messages={t.raw("ContactForFideCourses.ContactFideForm")} />
            </div>
        </section>
    );
}

function Questions() {
    const t = useTranslations("Fide.FideFAQ");
    const fr = useLocale() === "fr";
    return (
        <section className={s.faq} id="FideFAQ">
            <div>
                <h2>
                    {fr ? (
                        <>
                            Questions <em>fréquentes</em>
                        </>
                    ) : (
                        <>
                            Frequently asked <em>questions</em>
                        </>
                    )}
                </h2>
                <p>{t("subtitle")}</p>
            </div>
            <FideFaq variant="thin" showHeader={false} />
        </section>
    );
}

export default function Guide() {
    return (
        <div className={s.guide}>
            <Contents />
            <div className={s.body}>
                <Hero />
                <Overview />
                <Permits />
                <Exams />
                <Pdf />
                <Preparation />
                <Tips />
                <Guides />
                <Contact />
                <Questions />
            </div>
        </div>
    );
}

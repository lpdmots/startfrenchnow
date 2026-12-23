import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, ArrowUpRight, FileCheck2, MessagesSquare, Plus, Target } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { AskForPdf } from "../../fide/components/AskForPdf";
import { BookFirstMeeting } from "../../fide/components/BookFirstMeeting";
import { ContactFideForm } from "../../fide/components/ContactFideForm";
import { getFormMessages } from "../../fide/components/GetPdfBand";
import { ROUTES, type GuideCopy } from "../copy";
import { ART, SITUATIONS } from "./art";
import { Checklist } from "./Checklist";
import { LevelBoard, type BoardRoute } from "./LevelBoard";
import { YoutubeFrame } from "./YoutubeFrame";

/** Les clés des dictionnaires sont composées ici : on lit le traducteur sans le contrôle des clés. */
type Loose = { (key: string): string; rich: (key: string, values?: Record<string, unknown>) => ReactNode };
const loose = (t: unknown) => t as Loose;

const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;
// Dans les dictionnaires, le mot surligné d'un titre est balisé <hs1> à <hs6> ou <highlight>.
const titleRich = { hs1: mark, hs2: mark, hs3: mark, hs4: mark, hs5: mark, hs6: mark, highlight: mark, br: () => <br /> };

const strong = (chunks: ReactNode) => <b>{chunks}</b>;
const under = (chunks: ReactNode) => <b className="fg-u">{chunks}</b>;
const plain = (chunks: ReactNode) => <>{chunks}</>;
// Le texte courant : gras, et mots clés soulignés dans la couleur de la partie.
const textRich = {
    b: strong,
    strong,
    i: (chunks: ReactNode) => <em>{chunks}</em>,
    under1: under,
    under2: under,
    under3: under,
    under4: under,
    under5: under,
    under6: under,
    br: () => <br />,
};

const inlineLink = (href: string) =>
    function InlineLink(chunks: ReactNode) {
        return (
            <Link className="fg-inline" href={href}>
                {chunks}
            </Link>
        );
    };

/* ───────── Ouverture ───────── */

/** L'agenda du test : la hauteur de chaque bloc suit la durée de l'épreuve. */
function Agenda({ copy }: { copy: GuideCopy }) {
    const { agenda } = copy;
    const slot = (key: "speaking" | "listening" | "writing", href: string, minutes: number, art: (typeof ART)[keyof typeof ART]) => (
        <a className={`fg-slot is-${key}`} href={href} style={{ "--fg-min": minutes } as CSSProperties}>
            <span className="fg-slot-text">
                <span className="fg-slot-top">
                    <b>{agenda.slots[key].name}</b>
                    <span className="fg-slot-time">
                        {agenda.slots[key].time}
                        <ArrowDown size={15} strokeWidth={2.6} aria-hidden />
                    </span>
                </span>
                <span className="fg-slot-line">{agenda.slots[key].line}</span>
            </span>
            <Image src={art.src} alt="" width={art.width} height={art.height} sizes={key === "writing" ? "190px" : "90px"} priority />
        </a>
    );

    // Graduations de l'axe : la hauteur se lit en minutes, comme sur une règle.
    const tick = (at: string, minutes: number) => (
        <i className="fg-tick" style={{ "--fg-at": at } as CSSProperties} aria-hidden>
            {minutes} min
        </i>
    );

    return (
        <div className="fg-agenda">
            <p className="fg-agenda-head">
                <b>{agenda.title}</b>
                <small>{agenda.note}</small>
            </p>
            <div className="fg-part">
                <p className="fg-part-name">
                    <b>{agenda.oral}</b>
                    <span>{agenda.oralTime}</span>
                    {tick("50%", 20)}
                </p>
                <div className="fg-part-slots">
                    {slot("speaking", "#fg-parler", 20, ART.speaking)}
                    {slot("listening", "#fg-comprendre", 20, ART.listening)}
                </div>
            </div>
            <p className="fg-agenda-gap">{agenda.gap}</p>
            <div className="fg-part">
                <p className="fg-part-name">
                    <b>{agenda.written}</b>
                    <span>{agenda.writtenTime}</span>
                    {tick("33.33%", 20)}
                    {tick("66.66%", 40)}
                </p>
                <div className="fg-part-slots">{slot("writing", "#fg-ecrire", 60, ART.writing)}</div>
            </div>
            <p className="fg-agenda-result">
                <span>{agenda.result}</span>
                <span className="fg-levels" aria-label="A1, A2, B1">
                    <b className="is-l1">A1</b>
                    <b className="is-l2">A2</b>
                    <b className="is-l3">B1</b>
                </span>
            </p>
        </div>
    );
}

export function Hero({ copy }: { copy: GuideCopy }) {
    const t = useTranslations("Fide.FidePageHero");
    const bullets = [
        ["understand", "red"],
        ["discover", "mint"],
        ["apply", "blue"],
    ] as const;

    return (
        <section className="fg-hero">
            <div className="fg-wrap fg-hero-grid">
                <div className="fg-hero-text">
                    <h1 className="fg-h1">{t.rich("title", titleRich)}</h1>
                    <p className="fg-lead">{t("subtitle")}</p>
                    <ul className="fg-bullets">
                        {bullets.map(([key, tone]) => (
                            <li key={key} className={`is-${tone}`}>
                                <i aria-hidden />
                                <p>{t.rich(`bullets.${key}`, { ...textRich, b: plain })}</p>
                            </li>
                        ))}
                    </ul>
                    <div className="fg-hero-cta">
                        <a className="fg-btn is-main" href="#fg-test">
                            {t("cta.primary")}
                            <ArrowDown size={19} aria-hidden />
                        </a>
                        <a className="fg-btn is-line" href="#fg-preparer">
                            {t("cta.secondary")}
                        </a>
                    </div>
                </div>
                <Agenda copy={copy} />
            </div>
        </section>
    );
}

/* ───────── Qu'est-ce que le test FIDE ? ───────── */

export function Overview({ copy }: { copy: GuideCopy }) {
    const t = useTranslations("Fide.FidePageOverview");
    const tx = loose(t);
    const levels = ["a1", "a2", "b1"] as const;

    return (
        <section className="fg-section" id="fg-test">
            <div className="fg-wrap">
                <h2 className="fg-h2 fg-overview-title" data-fg-reveal>
                    {t.rich("title", titleRich)}
                </h2>
                <div className="fg-overview-grid">
                    <div data-fg-reveal>
                        <YoutubeFrame id="Cc78NsVrKNY" title={t("videoTitle")} label={copy.exams.watch} />
                    </div>
                    <div className="fg-prose" data-fg-reveal>
                        <p>{t.rich("paragraphs.p1Text", textRich)}</p>
                        <p>{t.rich("paragraphs.p2Text", textRich)}</p>
                        <ul className="fg-parts" aria-label={copy.overview.parts}>
                            <li className="is-oral">
                                <i aria-hidden />
                                <p>
                                    <b>{t("examParts.oral.strong")}</b>
                                    {t("examParts.oral.rest")}
                                </p>
                            </li>
                            <li className="is-written">
                                <i aria-hidden />
                                <p>
                                    <b>{t("examParts.written.strong")}</b>
                                    {t("examParts.written.rest")}
                                </p>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="fg-life" data-fg-reveal>
                    <h3 className="fg-h4">{t("situationsLabel").replace(/\s*:\s*$/, "")}</h3>
                    <ul>
                        {SITUATIONS.map((item) => (
                            <li key={item.key}>
                                <Image src={item.src} alt="" width={item.width} height={item.height} sizes="(min-width: 800px) 190px, 30vw" />
                                <b>{tx(`situations.${item.key}`)}</b>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="fg-stairs-zone" data-fg-reveal>
                    <h3 className="fg-h4">{copy.overview.levels}</h3>
                    <ol className="fg-stairs">
                        {levels.map((level, i) => (
                            <li key={level} className={`is-l${i + 1}`} style={{ "--fg-i": i } as CSSProperties}>
                                <b>{level.toUpperCase()}</b>
                                <p>
                                    <span className="fg-sr">{tx(`levels.${level}.title`)}. </span>
                                    {tx(`levels.${level}.text`)}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="fg-more" data-fg-reveal>
                    <p>{t.rich("ctaLine.text", { link: inlineLink("/fide/private-courses") })}</p>
                    <Link className="fg-link" href="/blog/post/1-votre-guide-pratique-pour-reussir-le-test-fide">
                        {t("ctaGuide")}
                        <ArrowRight size={18} aria-hidden />
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ───────── Quel niveau pour votre démarche ? ───────── */

export function PermitPath({ copy, locale }: { copy: GuideCopy; locale: "fr" | "en" }) {
    const t = useTranslations("Fide.FidePermitPath");
    const tx = loose(t);
    const semUrl = `https://www.sem.admin.ch/sem/${locale}/home/integration-einbuergerung/mein-beitrag/zugewandert/sprache.html`;
    const routes: BoardRoute[] = ROUTES.map((route) =>
        route.key === "permitCEarly"
            ? { ...route, ...copy.board.early }
            : {
                  ...route,
                  title: tx(`cards.${route.key}.title`),
                  level: tx(`cards.${route.key}.level`),
                  text: tx(`cards.${route.key}.text`),
                  preparation: tx(`cards.${route.key}.preparation`),
              },
    );

    return (
        <section className="fg-section fg-permit" id="fg-niveau">
            <div className="fg-wrap fg-permit-grid">
                <div className="fg-permit-text" data-fg-reveal>
                    <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                    <p className="fg-lead">{t("intro")}</p>
                    <Image src={ART.permit.src} alt="" width={ART.permit.width} height={ART.permit.height} sizes="(min-width: 1000px) 420px, 80vw" />
                </div>
                <div className="fg-permit-board" data-fg-reveal>
                    <LevelBoard routes={routes} labels={copy.board} cta={t("cta")} ctaHref="#fg-preparer" />
                    <p className="fg-caveat">
                        {t("caveat")}{" "}
                        <a className="fg-inline" href={semUrl} target="_blank" rel="noopener noreferrer">
                            {t("officialSource")}
                            <ArrowUpRight size={16} aria-hidden />
                        </a>
                    </p>
                </div>
            </div>
        </section>
    );
}

/* ───────── Les épreuves ───────── */

/** Parler : l'épreuve part du A2, puis monte vers le B1 ou descend vers le A1. */
function Fork({ copy }: { copy: GuideCopy }) {
    const { fork } = copy.exams;
    return (
        <figure className="fg-diagram">
            <figcaption>{fork.title}</figcaption>
            <div className="fg-fork">
                <p className="fg-fork-start">
                    <b>A2</b>
                    <span>{fork.start}</span>
                </p>
                <svg viewBox="0 0 120 120" fill="none" aria-hidden preserveAspectRatio="none">
                    <path d="M4 60C50 60 60 26 112 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    <path d="M4 60C50 60 60 94 112 94" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <div className="fg-fork-ends">
                    <p>
                        <b>B1</b>
                        <span>{fork.up}</span>
                    </p>
                    <p>
                        <b>A1</b>
                        <span>{fork.down}</span>
                    </p>
                </div>
            </div>
        </figure>
    );
}

/** Comprendre : un tiers de la note de l'oral. */
function Weight({ copy }: { copy: GuideCopy }) {
    const { weight } = copy.exams;
    return (
        <figure className="fg-diagram">
            <figcaption>{weight.title}</figcaption>
            <div className="fg-weight">
                <p>
                    <b>2/3</b>
                    <span>{weight.speaking}</span>
                </p>
                <p className="is-current">
                    <b>1/3</b>
                    <span>{weight.listening}</span>
                </p>
            </div>
        </figure>
    );
}

/** Lire et écrire : trois modules, 1 à 3 ou 4 à 6 selon le niveau visé. */
function Modules({ copy }: { copy: GuideCopy }) {
    const { modules } = copy.exams;
    const groups = [
        { level: modules.low, numbers: [1, 2, 3] },
        { level: modules.high, numbers: [4, 5, 6] },
    ];
    return (
        <figure className="fg-diagram">
            <figcaption>{modules.title}</figcaption>
            <div className="fg-modules">
                {groups.map((group) => (
                    <p key={group.level}>
                        <span>
                            {group.numbers.map((n) => (
                                <i key={n}>
                                    <span className="fg-sr">{modules.module} </span>
                                    {n}
                                </i>
                            ))}
                        </span>
                        <b>{group.level}</b>
                    </p>
                ))}
            </div>
        </figure>
    );
}

export function Exams({ copy }: { copy: GuideCopy }) {
    const t = useTranslations("Fide.FidePageStickyExams");
    const tx = loose(t);
    const chapters = [
        {
            key: "speaking",
            id: "fg-parler",
            tone: "pink",
            art: ART.speaking,
            video: "HJ0gjYlbmAw",
            part: copy.agenda.oral,
            slot: copy.agenda.slots.speaking,
            list: "a2Tasks",
            items: ["1", "2", "3"],
            before: ["p1"],
            after: ["p2", "p4"],
            link: "/fide/private-courses",
            blog: "/blog/post/2-le-test-fide-la-partie-orale-parler",
            diagram: <Fork copy={copy} />,
        },
        {
            key: "listening",
            id: "fg-comprendre",
            tone: "mint",
            art: ART.listening,
            video: "q2ov3ONIszw",
            part: copy.agenda.oral,
            slot: copy.agenda.slots.listening,
            list: "levelFormat",
            items: ["a1", "a2", "b1"],
            before: ["p1"],
            after: ["p2", "p3"],
            link: "/fide/mock-exams",
            blog: "/blog/post/3-le-test-fide-la-partie-orale-comprendre",
            diagram: <Weight copy={copy} />,
        },
        {
            key: "readWrite",
            id: "fg-ecrire",
            tone: "purple",
            art: ART.writing,
            video: "aSyBOLTKkcc",
            part: copy.agenda.written,
            slot: copy.agenda.slots.writing,
            list: "structure",
            items: ["duration", "modules", "perModule"],
            before: ["p1", "p2"],
            after: ["p3", "p4"],
            link: "/fide/pack-fide",
            blog: "/blog/post/4-le-test-fide-lire-et-ecrire",
            diagram: <Modules copy={copy} />,
        },
    ];

    return (
        <section className="fg-section fg-exams" id="fg-epreuves">
            <div className="fg-wrap">
                <header className="fg-head" data-fg-reveal>
                    <h2 className="fg-h2">
                        <mark>{t("sectionTitleHighlight")}</mark> {t("sectionTitleSuffix")}
                    </h2>
                    <p className="fg-lead">{t("sectionSubtitle")}</p>
                </header>
            </div>

            {chapters.map((chapter, index) => (
                <article key={chapter.key} className={`fg-chapter is-${chapter.tone}${index % 2 ? " is-flip" : ""}`} id={chapter.id}>
                    <div className="fg-wrap">
                        <header className="fg-chapter-head">
                            <div className="fg-chapter-title">
                                <h3 className="fg-h3">{tx(`${chapter.key}.title`).replace(/\s+:/, "\u00a0:")}</h3>
                                <p className="fg-chapter-time">
                                    <b>{chapter.slot.time}</b>
                                    <span>{chapter.part}</span>
                                </p>
                            </div>
                            <Image className="fg-chapter-art" src={chapter.art.src} alt="" width={chapter.art.width} height={chapter.art.height} sizes="(min-width: 700px) 230px, 34vw" />
                        </header>

                        {/* Chaque épreuve s'ouvre sur son propre schéma, en grand. */}
                        {chapter.diagram}

                        <div className="fg-chapter-grid">
                            <div className="fg-prose">
                                {chapter.before.map((p) => (
                                    <p key={p}>{tx.rich(`${chapter.key}.paragraphs.${p}`, textRich)}</p>
                                ))}
                                <div className="fg-fiche">
                                    <b>{tx(`${chapter.key}.${chapter.list}.title`)}</b>
                                    <ul>
                                        {chapter.items.map((item) => (
                                            <li key={item}>
                                                <span>{tx.rich(`${chapter.key}.${chapter.list}.items.${item}`, textRich)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                {chapter.after.map((p) => (
                                    <p key={p}>{tx.rich(`${chapter.key}.paragraphs.${p}`, textRich)}</p>
                                ))}
                            </div>
                            <div className="fg-chapter-media">
                                <YoutubeFrame id={chapter.video} title={tx(`${chapter.key}.videoTitle`)} label={copy.exams.watch} />
                            </div>
                        </div>

                        <footer className="fg-chapter-foot">
                            <p>{tx.rich(`${chapter.key}.ctaLine.text`, { ...textRich, link: inlineLink(chapter.link) })}</p>
                            <Link className="fg-link" href={chapter.blog}>
                                {tx(`${chapter.key}.ctaGuide`)}
                                <ArrowRight size={18} aria-hidden />
                            </Link>
                        </footer>
                    </div>
                </article>
            ))}
        </section>
    );
}

/* ───────── Le guide PDF ───────── */

export function PdfBand() {
    const t = useTranslations("Fide.WhatIsFide");
    const messages = getFormMessages(t);

    return (
        <section className="fg-pdf" id="fg-pdf">
            <div className="fg-wrap fg-pdf-in" data-fg-reveal>
                <Image src={ART.pdf.src} alt="" width={ART.pdf.width} height={ART.pdf.height} sizes="(min-width: 800px) 250px, 40vw" />
                <div>
                    <h2 className="fg-h3">{t("AskForPdf.askTitelBand")}</h2>
                    <p>{t("AskForPdf.askDescription")}</p>
                </div>
                <div className="fg-pdf-form">
                    <AskForPdf messages={messages} withLabel={false} />
                </div>
            </div>
        </section>
    );
}

/* ───────── Choisir sa préparation ───────── */

export function Hub() {
    const t = useTranslations("Fide.FidePageHub");
    const tx = loose(t);
    const ways = [
        { key: "pack", href: "/fide/pack-fide", tone: "red", art: ART.pack },
        { key: "mockExams", href: "/fide/mock-exams", tone: "yellow", art: ART.mockExams },
        { key: "private", href: "/fide/private-courses", tone: "blue", art: ART.privateCourses },
    ] as const;

    return (
        <section className="fg-section" id="fg-preparer">
            <div className="fg-wrap">
                <header className="fg-head" data-fg-reveal>
                    <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                    <p className="fg-lead">{t("subtitle")}</p>
                </header>
                <div className="fg-ways">
                    {ways.map(({ key, href, tone, art }, i) => (
                        <Link key={key} href={href} className={`fg-way is-${tone}${i === 0 ? " is-lead" : ""}`} data-fg-reveal style={{ "--fg-i": i } as CSSProperties}>
                            <span className="fg-way-text">
                                <b className={i === 0 ? "fg-h2" : "fg-h3"}>{tx(`cards.${key}.title`)}</b>
                                <span>{tx(`cards.${key}.description`)}</span>
                                <span className="fg-way-go">
                                    {tx(`cards.${key}.cta`)}
                                    <i>
                                        <ArrowRight size={20} aria-hidden />
                                    </i>
                                </span>
                            </span>
                            <Image src={art.src} alt={tx(`cards.${key}.imageAlt`)} width={art.width} height={art.height} sizes={i === 0 ? "(min-width: 900px) 430px, 80vw" : "(min-width: 900px) 250px, 50vw"} />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────── Conseils pour le jour J ───────── */

export function Tips({ copy }: { copy: GuideCopy }) {
    const t = useTranslations("Fide.FidePageTips");
    const tx = loose(t);
    const tBand = useTranslations("Fide.ContactForFide");
    const tButton = useTranslations("Fide.HeroFide");
    const tips = ["1", "2", "3"];
    const tipIcons = [<Target key="t" size={22} />, <FileCheck2 key="f" size={22} />, <MessagesSquare key="m" size={22} />];
    const rich = { ...textRich, link: inlineLink("/fide/mock-exams") };
    const items = (group: string) => tips.map((n) => tx.rich(`${group}.items.${n}`, textRich));

    return (
        <section className="fg-section fg-tips" id="fg-conseils">
            <div className="fg-wrap">
                <header className="fg-tips-head" data-fg-reveal>
                    <div>
                        <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                        <p className="fg-lead">{t.rich("intro", textRich)}</p>
                    </div>
                    <Image src={ART.tips.src} alt="" width={ART.tips.width} height={ART.tips.height} sizes="340px" />
                </header>

                <div className="fg-tips-grid">
                    <div data-fg-reveal>
                        <YoutubeFrame id="wMv-bzxLmnk" title={t("videoTitle")} label={copy.exams.watch} />
                    </div>
                    <ul className="fg-advice" data-fg-reveal>
                        {tips.map((n) => (
                            <li key={n}>
                                <i aria-hidden>{tipIcons[Number(n) - 1]}</i>
                                <p>
                                    <b className="fg-advice-label">{tx(`tips.${n}.label`)}</b>
                                    {tx.rich(`tips.${n}.text`, rich)}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="fg-checks" data-fg-reveal>
                    <Checklist title={t("keyPoints.title")} items={items("keyPoints")} tone="purple" done={copy.tips.done} count={copy.tips.count} />
                    <Checklist title={t("examDay.title")} items={items("examDay")} tone="mint" done={copy.tips.done} count={copy.tips.count} />
                </div>

                <div className="fg-more" data-fg-reveal>
                    <span />
                    <Link className="fg-link" href="/blog/post/7-le-test-fide-conseils-et-strategies">
                        {t("ctaArticle")}
                        <ArrowRight size={18} aria-hidden />
                    </Link>
                </div>

                <div className="fg-call" data-fg-reveal>
                    <Image src={ART.call.src} alt="" width={ART.call.width} height={ART.call.height} sizes="280px" />
                    <p>
                        <b className="fg-call-title">{tBand("title")}</b>
                        {tBand("description")}
                    </p>
                    <BookFirstMeeting label={tButton("buttonPrimary")} className="fg-cta" />
                </div>
            </div>
        </section>
    );
}

/* ───────── Les guides détaillés ───────── */

export type GuideCard = { slug: string; title: string; description: string; image: string };

export function Guides({ guides, copy }: { guides: GuideCard[]; copy: GuideCopy }) {
    const t = useTranslations("Fide.FidePageDetailedGuides");

    return (
        <section className="fg-section fg-guides-section">
            <div className="fg-wrap">
                <header className="fg-head" data-fg-reveal>
                    <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                    <p className="fg-lead">{t("subtitle")}</p>
                </header>
                {guides.length === 0 ? (
                    <p>{t("empty")}</p>
                ) : (
                    <ul className="fg-guides">
                        {guides.map((guide) => (
                            <li key={guide.slug} data-fg-reveal>
                                <Link href={`/blog/post/${guide.slug}`}>
                                    <Image src={guide.image} alt="" width={352} height={198} sizes="176px" />
                                    <span>
                                        <b>
                                            <span className="fg-sr">{copy.guides.read}. </span>
                                            {guide.title}
                                        </b>
                                        <span>{guide.description}</span>
                                    </span>
                                    <i aria-hidden>
                                        <ArrowRight size={20} aria-hidden />
                                    </i>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

/* ───────── Contact ───────── */

export function Contact() {
    const t = useTranslations("Fide.ContactForFideCourses");
    const tButton = useTranslations("Fide.HeroFide");
    const form = "ContactFideForm";
    const messages = {
        objectifPlaceholder: t(`${form}.objectifPlaceholder`),
        objectifOptions: { preparationFide: t(`${form}.objectifOptions.preparationFide`), naturalisation: t(`${form}.objectifOptions.naturalisation`) },
        niveauActuelPlaceholder: t(`${form}.niveauActuelPlaceholder`),
        niveauActuelOptions: {
            a0: t(`${form}.niveauActuelOptions.a0`),
            a1: t(`${form}.niveauActuelOptions.a1`),
            a2: t(`${form}.niveauActuelOptions.a2`),
            b1: t(`${form}.niveauActuelOptions.b1`),
            unknown: t(`${form}.niveauActuelOptions.unknown`),
        },
        niveauSouhaitePlaceholder: t(`${form}.niveauSouhaitePlaceholder`),
        niveauSouhaiteOptions: {
            a1: t(`${form}.niveauSouhaiteOptions.a1`),
            a2: t(`${form}.niveauSouhaiteOptions.a2`),
            b1: t(`${form}.niveauSouhaiteOptions.b1`),
            unknown: t(`${form}.niveauSouhaiteOptions.unknown`),
        },
        specificRequestPlaceholder: t(`${form}.specificRequestPlaceholder`),
        emailPlaceholder: t(`${form}.emailPlaceholder`),
        button: t(`${form}.button`),
        successMessage: t(`${form}.successMessage`),
        errorMessage: t(`${form}.errorMessage`),
        subtitle: t(`${form}.subtitle`),
    };

    return (
        <section className="fg-section fg-contact-section" id="ContactForFIDECourses">
            <div className="fg-wrap">
                <div className="fg-contact" data-fg-reveal>
                    <div className="fg-contact-text">
                        <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                        <p className="fg-lead">{t.rich("description1", { ...textRich, textxl: plain })}</p>
                        <BookFirstMeeting label={tButton("buttonPrimary")} className="fg-cta" />
                    </div>
                    <div className="fg-form">
                        <ContactFideForm messages={messages} />
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ───────── Questions fréquentes ───────── */

export function Faq() {
    const t = useTranslations("Fide.FideFAQ");
    const tx = loose(t);
    const para = (...keys: string[]) => keys.map((key) => <p key={key}>{tx(key)}</p>);
    const list = (base: string, count: number, rich = false) => (
        <ul>
            {Array.from({ length: count }, (_, i) => (
                <li key={i}>{rich ? tx.rich(`${base}.item${i + 1}`, textRich) : tx(`${base}.item${i + 1}`)}</li>
            ))}
        </ul>
    );
    const outside = (href: string, label: string) => (
        <a className="fg-inline" href={href} target="_blank" rel="noopener noreferrer">
            {label}
            <ArrowUpRight size={16} aria-hidden />
        </a>
    );
    const both = { private: inlineLink("/fide/private-courses"), mock: inlineLink("/fide/mock-exams") };

    const items: { key: string; content: ReactNode }[] = [
        { key: "qu_est_ce_que_fide", content: para("qu_est_ce_que_fide.content") },
        {
            key: "de_quel_niveau_besoin",
            content: (
                <>
                    {para("de_quel_niveau_besoin.content.part1")}
                    {list("de_quel_niveau_besoin.content.list", 4)}
                    {para("de_quel_niveau_besoin.content.part2")}
                    <p>
                        {outside("https://fide-info.ch/doc/708/fideFR_CompetencesLinguistiques.pdf", t("de_quel_niveau_besoin.content.link"))}
                        {" · "}
                        {t.rich("quickAdvice.text", { link: inlineLink("#ContactForFIDECourses") })}
                    </p>
                </>
            ),
        },
        {
            key: "ou_et_quand_passer_examen",
            content: (
                <>
                    {para("ou_et_quand_passer_examen.content.part1")}
                    <p>
                        {outside("https://fide-service.ch/en/proofs/fide-test/", t("ou_et_quand_passer_examen.content.link"))}
                        {" · "}
                        {t.rich("trainFormat.text", { link: inlineLink("/fide/mock-exams") })}
                    </p>
                </>
            ),
        },
        { key: "combien_de_temps_examen", content: para("combien_de_temps_examen.content") },
        {
            key: "parties_examen",
            content: (
                <>
                    {para("parties_examen.content.part1")}
                    {list("parties_examen.content.list", 2, true)}
                </>
            ),
        },
        { key: "combien_coute_examen", content: para("combien_coute_examen.content") },
        { key: "resultats_examen", content: para("resultats_examen.content") },
        { key: "validite_examen", content: para("validite_examen.content") },
        { key: "nombre_de_passages", content: para("nombre_de_passages.content.part1", "nombre_de_passages.content.part2") },
        { key: "difficulte_examen", content: para("difficulte_examen.content") },
        {
            key: "duree_obtention_b1",
            content: para("duree_obtention_b1.content.part1", "duree_obtention_b1.content.part2", "duree_obtention_b1.content.part3", "duree_obtention_b1.content.part4"),
        },
        {
            key: "preparation_examen",
            content: (
                <>
                    {para("preparation_examen.content.part1", "preparation_examen.content.part2")}
                    <p>{t.rich("structuredPath.text", { link: inlineLink("/fide/pack-fide") })}</p>
                    <p>{t.rich("guidedPractice.text", both)}</p>
                </>
            ),
        },
        {
            key: "sujets_oral_examen",
            content: (
                <>
                    {para("sujets_oral_examen.content.part1")}
                    <p>{t.rich("oralPractice.text", both)}</p>
                </>
            ),
        },
        {
            key: "meilleure_ecole_preparation",
            content: (
                <>
                    {para("meilleure_ecole_preparation.content.part1", "meilleure_ecole_preparation.content.part2")}
                    {list("meilleure_ecole_preparation.content.list", 4)}
                    <p>
                        <a className="fg-inline" href="#ContactForFIDECourses">
                            {t("meilleure_ecole_preparation.content.link")}
                        </a>
                    </p>
                </>
            ),
        },
    ];

    // Deux colonnes de questions : chacune s'ouvre sans déplacer l'autre.
    const half = Math.ceil(items.length / 2);
    const columns = [items.slice(0, half), items.slice(half)];

    return (
        <section className="fg-section fg-faq" id="fg-questions">
            <div className="fg-wrap">
                <header className="fg-faq-head" data-fg-reveal>
                    <div>
                        <h2 className="fg-h2">{t.rich("title", titleRich)}</h2>
                        <p className="fg-lead">{t("subtitle")}</p>
                    </div>
                    <Image src={ART.questions.src} alt="" width={ART.questions.width} height={ART.questions.height} sizes="220px" />
                </header>
                <div className="fg-faq-list" data-fg-reveal>
                    {columns.map((column, c) => (
                        <div key={c}>
                            {column.map((item, i) => (
                                <details key={item.key} name="fg-faq" open={c === 0 && i === 0}>
                                    <summary>
                                        <h3>{tx(`${item.key}.title`)}</h3>
                                        <span>
                                            <Plus size={20} aria-hidden />
                                        </span>
                                    </summary>
                                    <div>{item.content}</div>
                                </details>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarCheck, Check, Play, Plus, Volume2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { InstagramBig } from "@/app/components/common/logos/Instagram";
import { TiktokBig } from "@/app/components/common/logos/Tiktok";
import { UdemyBig } from "@/app/components/common/logos/Udemy";
import { YoutubeBig } from "@/app/components/common/logos/Youtube";
import { homeFaqItemKeys } from "@/app/components/sfn/home/homeFaqItemKeys";
import { BookFirstMeeting } from "../../fide/components/BookFirstMeeting";
import { ContactFideForm } from "../../fide/components/ContactFideForm";
import { sharedFideReviews } from "../../fide/components/ReviewsFide";
import type { HomeCopy } from "../copy";
import { Draw } from "./Draw";
import { PenArrow, PenCircle } from "./Pen";
import { PresentationVideo } from "./PresentationVideo";
import { ReadMore } from "./ReadMore";
import { ReviewsRail } from "./ReviewsRail";

// Les dessins de la page. Pour en changer un, il suffit de remplacer son chemin ici.
const ART = {
    learn: { src: "/images/fide/pack-fide-fable/lecon-video.webp", width: 900, height: 599 },
    train: { src: "/images/fide/pack-fide-fable/tirage.webp", width: 900, height: 611 },
    single: { src: "/images/fide/pack-fide-fable/examen-termine.webp", width: 720, height: 569 },
    teacher: { src: "/images/fide/dashboard/cours-prives.webp", width: 800, height: 600 },
    meeting: { src: "/images/fide/pack-fide-fable/plan-prof.webp", width: 900, height: 599 },
    switzerland: { src: "/images/fide/home-fable/suisse.webp", width: 1200, height: 800 },
    values: { src: "/images/fide/pack-fide-fable/preparer-examen.webp", width: 800, height: 677 },
    questions: { src: "/images/fide/home-fable/questions.webp", width: 900, height: 1001 },
    learners: { src: "/images/fide/home-fable/eleves.webp", width: 1500, height: 736 },
    contact: { src: "/images/fide/pack-fide-fable/oral-ia.webp", width: 900, height: 610 },
} as const;

type Props = { copy: HomeCopy };

/** Un titre en morceaux : les morceaux de rang impair sont surlignés. */
function Marked({ parts }: { parts: readonly string[] }) {
    return <>{parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}

// Les balises des dictionnaires du site, rendues dans le vocabulaire de cette page.
const plain = (chunks: ReactNode) => <>{chunks}</>;
const strong = (chunks: ReactNode) => <b>{chunks}</b>;
const under = (chunks: ReactNode) => <span className="hf-under">{chunks}</span>;
const rich = {
    b: strong,
    under,
    under1: under,
    under2: under,
    under3: under,
    under4: under,
    under5: under,
    under6: under,
    textxl: plain,
    noWrap: plain,
    hs1: plain,
    hs2: plain,
    hs3: plain,
    hs4: plain,
    hs5: plain,
    hs6: plain,
    em: strong,
    br: () => <> </>,
};
const link = (href: string) =>
    function RichLink(chunks: ReactNode) {
        return href.startsWith("#") ? <a href={href}>{chunks}</a> : <Link href={href}>{chunks}</Link>;
    };
const links = {
    linkTeacher: link("#whoami"),
    linkUdemy: link("#avis"),
    linkContact: link("#ContactForFIDECourses"),
    linkScenarios: link("/fide/exams"),
    linkMock: link("/fide/mock-exams"),
    linkPack: link("/fide/pack-fide"),
    linkPrivate: link("/fide/private-courses"),
};

/* ───────── Ouverture ───────── */
export function Hero({ copy }: Props) {
    const t = useTranslations("HeroSfn");

    return (
        <section className="hf-hero">
            <div className="hf-wrap hf-hero-grid">
                <div className="hf-hero-text">
                    <h1 className="hf-h1">
                        <Marked parts={copy.titles.hero} />
                    </h1>
                    <p className="hf-lead">{copy.hero.lead}</p>
                    <p className="hf-levels">
                        <span>{copy.hero.levels}</span>
                        <i>A1</i>
                        <i>A2</i>
                        <i>B1</i>
                    </p>
                    <div className="hf-hero-cta">
                        <a href="#ContactForFIDECourses" className="hf-btn is-main">
                            <CalendarCheck size={20} aria-hidden />
                            {t("btn_beginner_course")}
                        </a>
                        <a href="#formules" className="hf-btn is-line">
                            {copy.hero.plans}
                            <ArrowDown size={19} aria-hidden />
                        </a>
                    </div>
                </div>

                <figure className="hf-stage">
                    <PresentationVideo videoKey="fide/videopresentation-soustitres-encode.mp4" poster="/images/fide-presentation-thumbnail.webp" label={copy.hero.play} />
                    {/* Deux fragments du produit posés sur le cadre : une carte de vocabulaire et un verdict d'examen blanc. */}
                    <div className="hf-sticker is-word" aria-hidden>
                        <small>{copy.hero.card.label}</small>
                        <b lang="fr">
                            <span>
                                <Volume2 size={17} />
                            </span>
                            {copy.hero.card.word}
                        </b>
                        <em>{copy.hero.card.meaning}</em>
                    </div>
                    <div className="hf-sticker is-verdict" aria-hidden>
                        <span className="hf-grade">
                            <PenCircle />
                            {copy.hero.verdict.level}
                        </span>
                        <p>
                            <small>{copy.hero.verdict.label}</small>
                            <b>{copy.hero.verdict.text}</b>
                        </p>
                    </div>
                    <figcaption>
                        <Image src="/images/yoh-coussot-red-small.png" alt="" width={44} height={44} />
                        {copy.hero.teacher}
                    </figcaption>
                </figure>
            </div>

            <div className="hf-wrap">
                <dl className="hf-proof">
                    {copy.hero.proof.map((item) => (
                        <div key={item.label}>
                            <dt>
                                <mark>{item.value}</mark>
                            </dt>
                            <dd>{item.label}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

/* ───────── Les deux packs ───────── */
function LessonScreen({ copy }: { copy: HomeCopy["plans"]["lesson"] }) {
    return (
        <div className="hf-screen hf-lesson" aria-hidden>
            <p className="hf-screen-label">{copy.label}</p>
            <div className="hf-lesson-head">
                <span className="hf-lesson-thumb">
                    <Image src="/images/fide/lessons/la-poste-2.webp" alt="" width={300} height={300} sizes="80px" />
                    <i>
                        <Play size={13} />
                    </i>
                </span>
                <p>
                    <b lang="fr">{copy.title}</b>
                    <small>{copy.meta}</small>
                </p>
            </div>
            <ul className="hf-lesson-tabs">
                {copy.tabs.map((tab, i) => (
                    <li key={tab} className={i === 1 ? "is-current" : undefined}>
                        {tab}
                    </li>
                ))}
            </ul>
            <ul className="hf-lesson-words">
                {copy.words.map(([word, meaning]) => (
                    <li key={word}>
                        <span>
                            <Volume2 size={16} />
                        </span>
                        <b lang="fr">{word}</b>
                        <em>{meaning}</em>
                    </li>
                ))}
            </ul>
        </div>
    );
}

type PlanProps = { plan: HomeCopy["plans"]["classique"] & { plus?: string }; once: string; tone: "classique" | "premium"; num: number; art: (typeof ART)[keyof typeof ART]; href: string; children: ReactNode };

function Plan({ plan, once, tone, num, art, href, children }: PlanProps) {
    return (
        <article className={`hf-plan is-${tone}`} data-hf-reveal style={{ "--hf-i": num - 1 } as CSSProperties}>
            <header>
                <div>
                    <h3>
                        <span className="hf-step" aria-label={plan.step}>
                            {num}
                        </span>
                        <b>{plan.verb}</b>
                        <span>{plan.what}</span>
                    </h3>
                    <p className="hf-plan-tag">
                        <span className="hf-chip">{plan.name}</span>
                        <b className="hf-price">
                            {tone === "premium" && <PenCircle stretch />}
                            {plan.price}
                        </b>
                        <small>{once}</small>
                    </p>
                </div>
                <Image src={art.src} alt="" width={art.width} height={art.height} sizes="(min-width: 900px) 260px, 46vw" />
            </header>
            <p className="hf-plan-who">{plan.who}</p>
            {children}
            {plan.plus && (
                <p className="hf-plan-plus">
                    <Plus size={16} strokeWidth={3} aria-hidden />
                    {plan.plus}
                </p>
            )}
            <ul className="hf-checks">
                {plan.points.map((point) => (
                    <li key={point}>
                        <Check size={15} strokeWidth={3.2} aria-hidden />
                        {point}
                    </li>
                ))}
            </ul>
            <Link href={href} className={`hf-btn is-wide ${tone === "premium" ? "is-dark" : "is-line"}`}>
                {plan.cta}
                <ArrowRight size={19} aria-hidden />
            </Link>
        </article>
    );
}

export function Plans({ copy }: Props) {
    const t = useTranslations("HomePreparationOptions.cards");
    const plans = copy.plans;
    const shorts = [
        { tone: "purple", href: "/fide/mock-exams", art: ART.single, title: plans.single.title, text: plans.single.text, cta: t("mockExams.cta") },
        { tone: "blue", href: "/fide/private-courses", art: ART.teacher, title: plans.private.title, text: t("private.description"), cta: t("private.cta") },
    ];

    return (
        <section className="hf-section hf-plans" id="formules">
            <div className="hf-wrap">
                <header className="hf-head is-center" data-hf-reveal>
                    <h2 className="hf-h2">
                        <Marked parts={plans.title} />
                    </h2>
                    <p className="hf-lead">{plans.lead}</p>
                </header>

                <div className="hf-duo">
                    <Plan plan={plans.classique} once={plans.once} tone="classique" num={1} art={ART.learn} href="/fide/pack-fide">
                        <LessonScreen copy={plans.lesson} />
                    </Plan>
                    <span className="hf-then" aria-hidden>
                        {plans.then}
                        <PenArrow />
                    </span>
                    <Plan plan={plans.premium} once={plans.once} tone="premium" num={2} art={ART.train} href="/fide/pack-fide">
                        <Draw copy={plans.draw} />
                    </Plan>
                </div>

                <p className="hf-bridge" data-hf-reveal>
                    <b>{plans.bridge[0]}</b> {plans.bridge[1]}
                </p>

                <h3 className="hf-also-title" data-hf-reveal>
                    {plans.also}
                </h3>
                <div className="hf-also">
                    {shorts.map((item, i) => (
                        <Link key={item.href} href={item.href} className={`hf-short is-${item.tone}`} data-hf-reveal style={{ "--hf-i": i } as CSSProperties}>
                            <Image src={item.art.src} alt="" width={item.art.width} height={item.art.height} sizes="170px" />
                            <div>
                                <b>{item.title}</b>
                                <p>{item.text}</p>
                                <span>{item.cta}</span>
                            </div>
                            <i>
                                <ArrowRight size={20} aria-hidden />
                            </i>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────── L'entretien gratuit ───────── */
export function Meeting({ copy }: Props) {
    const t = useTranslations("Fide.ContactForFide");
    const tButton = useTranslations("Fide.HeroFide");

    return (
        <section className="hf-meeting-section">
            <div className="hf-wrap">
                <div className="hf-meeting" data-hf-reveal>
                    <Image src={ART.meeting.src} alt="" width={ART.meeting.width} height={ART.meeting.height} sizes="(min-width: 800px) 300px, 60vw" />
                    <div>
                        <h2 className="hf-h3">
                            <Marked parts={copy.meeting.title} />
                        </h2>
                        <p>{t("description")}</p>
                    </div>
                    <BookFirstMeeting label={tButton("buttonPrimary")} className="hf-book" />
                </div>
            </div>
        </section>
    );
}

/* ───────── Le témoignage de Rita ───────── */
export function Rita({ copy }: Props) {
    const t = useTranslations("HomeRitaVideo");
    const tReview = useTranslations("Fide.ReviewsFide.circularProgress");
    const locale = useLocale();
    const review = sharedFideReviews.find((item) => item.isVideo);
    if (!review?.videoUrl) return null;

    const date = review.date ? new Date(review.date).toLocaleDateString(locale, { month: "long", year: "numeric" }) : null;
    const subtitles = [
        ...(review.subtitleENUrl ? [{ src: review.subtitleENUrl, lang: "en", label: "English" }] : []),
        ...(review.subtitleFRUrl ? [{ src: review.subtitleFRUrl, lang: "fr", label: "Français" }] : []),
    ];

    return (
        <section className="hf-section hf-rita">
            <div className="hf-wrap hf-rita-grid">
                <div className="hf-rita-video" data-hf-reveal>
                    <PresentationVideo videoKey={review.videoUrl} poster={review.videoThumbnail} label={t("play_video")} subtitles={subtitles} portrait />
                </div>
                <div className="hf-rita-text" data-hf-reveal style={{ "--hf-i": 1 } as CSSProperties}>
                    <h2 className="hf-h2">
                        <Marked parts={copy.titles.rita} />
                    </h2>
                    <div className="hf-sheet">
                        <p className="hf-screen-label">{copy.rita.sheet}</p>
                        <div className="hf-sheet-row">
                            {review.progressTo && (
                                <span className="hf-grade is-big">
                                    <PenCircle />
                                    {review.progressTo}
                                </span>
                            )}
                            <p>
                                {typeof review.score === "number" && <b>{review.score}&nbsp;%</b>}
                                <small>
                                    {review.progressFrom && review.progressTo ? tReview("progress", { progressFrom: review.progressFrom, progressTo: review.progressTo }) : copy.rita.level}
                                    {typeof review.lessons === "number" ? ` · ${review.lessons} ${tReview("lessons").toLowerCase()}` : null}
                                </small>
                            </p>
                            {typeof review.score === "number" && <progress value={review.score} max={100} aria-hidden />}
                        </div>
                    </div>
                    <blockquote>
                        <p className="hf-quote">« {review.title} »</p>
                        <ReadMore more={copy.rita.more} less={copy.rita.less}>
                            {review.modalComment ?? review.comment}
                        </ReadMore>
                    </blockquote>
                    <div className="hf-rita-name">
                        <span className="hf-review-avatar">{review.userImage}</span>
                        <span>
                            <b>{review.userName}</b>
                            {date && <small>{date}</small>}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ───────── Le test FIDE, pour quoi faire ? ───────── */
export function WhyFide({ copy }: Props) {
    const t = useTranslations("WhyFideHome");
    const points = ["permit", "integration"] as const;

    return (
        <section className="hf-section hf-why">
            <div className="hf-wrap hf-why-grid">
                <div data-hf-reveal>
                    <h2 className="hf-h2">
                        <Marked parts={copy.titles.why} />
                    </h2>
                    <p className="hf-lead">{t("description")}</p>
                    <ul className="hf-bullets">
                        {points.map((point) => (
                            <li key={point}>
                                <i aria-hidden />
                                <div>
                                    <b>{t(`points.${point}.title`)}</b>
                                    <p>{t(`points.${point}.description`)}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <div className="hf-why-links">
                        <Link href="/fide" className="hf-btn is-dark">
                            {t("cta")}
                            <ArrowRight size={19} aria-hidden />
                        </Link>
                        <a href="https://fide-service.ch/fr/home" target="_blank" rel="noopener noreferrer" className="hf-text-link">
                            {t("officialCta")}
                            <ArrowUpRight size={17} aria-hidden />
                        </a>
                    </div>
                </div>
                <Image
                    src={ART.switzerland.src}
                    alt={t("imageAlt")}
                    width={ART.switzerland.width}
                    height={ART.switzerland.height}
                    sizes="(min-width: 1000px) 560px, 88vw"
                    data-hf-reveal
                    style={{ "--hf-i": 1 } as CSSProperties}
                />
            </div>
        </section>
    );
}

/* ───────── Pourquoi notre préparation ───────── */
export function Values({ copy }: Props) {
    const t = useTranslations("CoreValuesMethod");
    const values = ["serious", "fun", "fullMethod", "smartLearning"] as const;
    const tones = ["purple", "mint", "red", "blue"];

    return (
        <section className="hf-section hf-values">
            <div className="hf-wrap hf-split">
                <header className="hf-head" data-hf-reveal>
                    <h2 className="hf-h2">
                        <Marked parts={copy.titles.values} />
                    </h2>
                    <Image src={ART.values.src} alt="" width={ART.values.width} height={ART.values.height} sizes="280px" />
                </header>
                <ul className="hf-ledger" data-hf-reveal>
                    {values.map((value, i) => (
                        <li key={value} className={`is-${tones[i]}`}>
                            <i aria-hidden />
                            <div>
                                <h3>{t(`coreValues.${value}.title`)}</h3>
                                <p>{t.rich(`coreValues.${value}.content`, { ...rich, ...links })}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/* ───────── La communauté ───────── */
export function Social() {
    const t = useTranslations("HomeSocialProofBand");
    const items = [
        { key: "youtube", href: "https://www.youtube.com/@startfrenchnow", logo: <YoutubeBig height={20} width={92} /> },
        { key: "tiktok", href: "https://www.tiktok.com/@startfrenchnow", logo: <TiktokBig height={28} width={96} /> },
        { key: "instagram", href: "https://www.instagram.com/startfrenchnow", logo: <InstagramBig height={24} width={96} /> },
        { key: "udemy", href: "https://www.udemy.com/user/yohann-coussot/", logo: <UdemyBig height={22} width={92} /> },
    ] as const;

    return (
        <section className="hf-social-section">
            <div className="hf-wrap">
                <div className="hf-social" data-hf-reveal>
                    <header>
                        <h2 className="hf-h3">{t("title")}</h2>
                        <p>{t.rich("subtitle", rich)}</p>
                    </header>
                    <ul>
                        {items.map(({ key, href, logo }) => (
                            <li key={key} className={`is-${key}`}>
                                <a href={href} target="_blank" rel="noopener noreferrer">
                                    <span aria-hidden>{logo}</span>
                                    <b>
                                        <mark>{t(`items.${key}.count`)}</mark>
                                    </b>
                                    <em>{t(`items.${key}.label`)}</em>
                                    <small>{t(`items.${key}.description`)}</small>
                                    <ArrowUpRight size={18} aria-hidden />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

/* ───────── Le professeur ───────── */
export function Teacher({ copy }: Props) {
    const t = useTranslations("WhoIAm");
    const facts = ["nativeCertified", "experience", "expertBeginners"] as const;

    return (
        <section className="hf-section hf-teacher" id="whoami">
            <div className="hf-wrap hf-teacher-grid">
                <div className="hf-portrait" data-hf-reveal>
                    <Image src="/images/yoh-coussot-red.png" alt="Yohann Coussot" width={600} height={600} sizes="(min-width: 1000px) 440px, 80vw" />
                </div>
                <div data-hf-reveal style={{ "--hf-i": 1 } as CSSProperties}>
                    <h2 className="hf-h2" lang="fr">
                        <Marked parts={copy.teacher.hello} />
                    </h2>
                    <p className="hf-lead">{t.rich("description", rich)}</p>
                    <ul className="hf-ledger is-compact">
                        {facts.map((fact) => (
                            <li key={fact}>
                                <i aria-hidden />
                                <div>
                                    <h3>{t(`bulletPoints.${fact}.title`)}</h3>
                                    <p>{t(`bulletPoints.${fact}.content`)}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <a href="#ContactForFIDECourses" className="hf-btn is-dark">
                        {t("moreAboutMe")}
                        <ArrowRight size={19} aria-hidden />
                    </a>
                </div>
            </div>
        </section>
    );
}

/* ───────── Les avis ───────── */
export function Reviews({ copy }: Props) {
    const t = useTranslations("CommentsCarousel");

    return (
        <section className="hf-section hf-reviews" id="avis">
            <div className="hf-wrap">
                <header className="hf-head has-art" data-hf-reveal>
                    <div>
                        <h2 className="hf-h2">
                            <Marked parts={copy.titles.reviews} />
                        </h2>
                        <p className="hf-lead">{t("description")}</p>
                    </div>
                    <Image src={ART.learners.src} alt="" width={ART.learners.width} height={ART.learners.height} sizes="(min-width: 1000px) 520px, 92vw" />
                </header>
            </div>
            <ReviewsRail labels={copy.reviews} />
        </section>
    );
}

/* ───────── Les questions ───────── */
export function Faq({ copy }: Props) {
    const t = useTranslations("HomeFaq");

    return (
        <section className="hf-section hf-faq" id="questions">
            <div className="hf-wrap hf-split">
                <header className="hf-head" data-hf-reveal>
                    <h2 className="hf-h2">
                        <Marked parts={copy.titles.faq} />
                    </h2>
                    <p className="hf-lead">{t("subtitle")}</p>
                    <Image src={ART.questions.src} alt="" width={ART.questions.width} height={ART.questions.height} sizes="240px" />
                </header>
                <div className="hf-faq-list" data-hf-reveal>
                    {homeFaqItemKeys.map((key, i) => (
                        <details key={key} name="hf-faq" open={i === 0}>
                            <summary>
                                {t(`items.${key}.title`)}
                                <span>
                                    <Plus size={20} aria-hidden />
                                </span>
                            </summary>
                            <p>{t.rich(`items.${key}.content`, { ...rich, ...links })}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────── Le contact : la fin de la page ───────── */
export function Contact({ copy }: Props) {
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
        <section className="hf-contact-section" id="ContactForFIDECourses">
            <div className="hf-wrap">
                <div className="hf-contact" data-hf-reveal>
                    <div className="hf-contact-text">
                        <h2 className="hf-h2">
                            <Marked parts={copy.titles.contact} />
                        </h2>
                        <p className="hf-lead">{t.rich("description1", rich)}</p>
                        <BookFirstMeeting label={tButton("buttonPrimary")} className="hf-book" />
                        <Image src={ART.contact.src} alt="" width={ART.contact.width} height={ART.contact.height} sizes="(min-width: 1000px) 340px, 70vw" />
                    </div>
                    <div className="hf-form">
                        <ContactFideForm messages={messages} />
                    </div>
                </div>
            </div>
        </section>
    );
}

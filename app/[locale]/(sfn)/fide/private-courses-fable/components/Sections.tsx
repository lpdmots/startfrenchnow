import Image from "next/image";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, BookOpen, Check, GraduationCap, Headphones, Mic, PencilLine, Plus, Star, Trophy, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import LinkArrow from "@/app/components/common/LinkArrow";
import { UdemySmall } from "@/app/components/common/logos/Udemy";
import { intelRich } from "@/app/lib/intelRich";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { BEATS, type CoursesCopy } from "../copy";
import { ART, TEACHER_PHOTO } from "./art";
import { HoursBoard } from "./HoursBoard";
import { LessonStage } from "./LessonStage";
import { LessonVideo } from "./LessonVideo";
import { PlanForm } from "./PlanForm";
import { ReviewsWall } from "./ReviewsWall";

const CALENDLY = "https://calendly.com/yohann-startfrenchnow/15min";

const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;
const bold = (chunks: ReactNode) => <b>{chunks}</b>;
const under = (chunks: ReactNode) => <u>{chunks}</u>;
const plain = (chunks: ReactNode) => <>{chunks}</>;
// Dans les dictionnaires, le mot surligné d'un titre est balisé <hs1> à <hs6>, un mot souligné <under1> à <under6>.
const tags = (render: (chunks: ReactNode) => ReactNode, name: string) => Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`${name}${n}`, render]));
const rich = {
    ...intelRich(),
    ...tags(mark, "hs"),
    ...tags(under, "under"),
    ...tags(bold, "b"),
    b: bold,
    textxl: plain,
    noWrap: (chunks: ReactNode) => <span className="pc-nowrap">{chunks}</span>,
    br: () => " ",
};
/** Dans un titre, un mot souligné passe lui aussi au surligneur. */
const richTitle = { ...rich, ...tags(mark, "under") };

/* ───────── Ouverture : un cours en quatre moments ───────── */
export function Hero({ copy, locale }: { copy: CoursesCopy; locale: string }) {
    const t = useTranslations("Fide.PrivateCoursesHero");
    const ratings = useTranslations("Fide.CourseRatings");
    const cards = BEATS.map(({ key }) => ({ key, title: t(`cards.${key}.title`), text: t(`cards.${key}.text`) }));

    return (
        <section className="pc-hero">
            <div className="pc-wrap pc-hero-grid">
                <div className="pc-hero-text">
                    <h1 className="pc-h1">{t.rich("title.full", rich)}</h1>
                    <p className="pc-lead">{t("subtitle")}</p>
                    <div className="pc-actions">
                        <a className="pc-btn is-main" href="#pc-formules">
                            {t("ctaPrimary")}
                            <ArrowDown size={20} aria-hidden />
                        </a>
                        <div className="pc-meet is-line">
                            <BookFirstMeeting label={t("ctaSecondary")} />
                        </div>
                    </div>
                    <ul className="pc-proof">
                        <li>
                            <b>300+</b> {ratings("learners")}
                        </li>
                        <li>
                            <b>{locale === "fr" ? "98 %" : "98%"}</b> {ratings("successRate").toLowerCase()}
                        </li>
                    </ul>
                </div>
                <LessonStage cards={cards} labels={copy.hero} imageAlt={t("imageAlt")} showGloss={locale !== "fr"} />
            </div>
        </section>
    );
}

/* ───────── Le professeur et la comparaison ───────── */
export function Teacher({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.Formateur");
    const table = useTranslations("Fide.Formateur.ComparativeTabel");
    const facts = [
        { Icon: GraduationCap, tone: "mint", text: t.rich("competences.description1", rich) },
        { Icon: Trophy, tone: "pink", text: t.rich("competences.description2", rich) },
        { Icon: BookOpen, tone: "yellow", text: t.rich("competences.description3", rich) },
    ];
    const rows = [
        ["FIDE_Expertise", true],
        ["Personalized_Preparation", true],
        ["Flexible_Scheduling", false],
        ["Latest_Scenarios", false],
        ["Self_Study_Platform", false],
        ["Continuous_Support", false],
    ] as const;
    const yes = (
        <span className="pc-yes">
            <Check size={18} aria-hidden />
            <span className="pc-sr">{copy.teacher.yes}</span>
        </span>
    );
    const no = (
        <span className="pc-no">
            <X size={18} aria-hidden />
            <span className="pc-sr">{copy.teacher.no}</span>
        </span>
    );

    return (
        <section className="pc-section pc-teacher" id="pc-prof">
            <div className="pc-wrap">
                <h2 className="pc-h2">{t.rich("title", richTitle)}</h2>
                <div className="pc-teacher-grid">
                    <div className="pc-prof">
                        <figure>
                            <Image src={TEACHER_PHOTO} width={520} height={520} alt={copy.teacher.photoAlt} sizes="(min-width: 900px) 240px, 40vw" />
                            <figcaption>
                                <small>{t("formateurTitle")}</small>
                                <b>{t("formateurName")}</b>
                                <span>{t("formateurRole")}</span>
                            </figcaption>
                        </figure>
                        <ul className="pc-facts">
                            {facts.map(({ Icon, tone, text }, index) => (
                                <li key={index}>
                                    <i data-tone={tone}>
                                        <Icon size={22} aria-hidden />
                                    </i>
                                    <p>{text}</p>
                                </li>
                            ))}
                            <li>
                                <i data-tone="blue">
                                    <UdemySmall height={26} width={26} />
                                </i>
                                <p>
                                    {t.rich("competences.description4", rich)}
                                    <a className="pc-stars" href="https://www.udemy.com/user/yohann-coussot/" target="_blank" rel="noopener noreferrer">
                                        <b>{copy.teacher.udemyLearners}</b>
                                        <span aria-hidden>
                                            {[0, 1, 2, 3, 4].map((n) => (
                                                <Star key={n} size={15} fill="currentColor" />
                                            ))}
                                        </span>
                                        <span className="pc-sr">{copy.teacher.udemyStars}</span>
                                    </a>
                                </p>
                            </li>
                        </ul>
                    </div>

                    <div className="pc-versus">
                        <h3 className="pc-h3">{t.rich("citation", richTitle)}</h3>
                        <div className="pc-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th scope="col">
                                            <span className="pc-sr">{copy.teacher.criterion}</span>
                                        </th>
                                        <th scope="col">{table("headings.Others")}</th>
                                        <th scope="col">{table("headings.OurOffer")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(([key, others]) => (
                                        <tr key={key}>
                                            <th scope="row">
                                                <span className="pc-long">{table(`titles.${key}`)}</span>
                                                <span className="pc-short">{table(`smallTitles.${key}`)}</span>
                                            </th>
                                            <td>{others ? yes : no}</td>
                                            <td>{yes}</td>
                                        </tr>
                                    ))}
                                    <tr className="is-price">
                                        <th scope="row">{table("titles.Price_Hour")}</th>
                                        <td>{table.rich("offers.Others_Range", rich)}</td>
                                        <td>{table.rich("offers.Price_From", rich)}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <a className="pc-btn is-dark" href="#pc-formules">
                            {t("cta")}
                            <ArrowDown size={20} aria-hidden />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ───────── L'entretien gratuit : un mot du prof ───────── */
export function Meeting({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.ContactForFide");
    const button = useTranslations("Fide.HeroFide");

    return (
        <section className="pc-meeting">
            <div className="pc-wrap">
                <div className="pc-note">
                    <Image className="pc-note-face" src={TEACHER_PHOTO} width={160} height={160} alt={copy.teacher.photoAlt} sizes="84px" />
                    <div className="pc-note-bubble">
                        <div>
                            <h2 className="pc-h3">{t("title")}</h2>
                            <p>{t("description")}</p>
                        </div>
                        <div className="pc-meet">
                            <BookFirstMeeting label={button("buttonPrimary")} />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ───────── Les formules : compter ses heures ───────── */
export function Pricing({ copy, callbackPath }: { copy: CoursesCopy; callbackPath: string }) {
    const page = useTranslations("Fide.PrivateCoursesPage");
    const t = useTranslations("Fide.PrivateCoursesPricing");
    const slider = useTranslations("Fide.PriceSliderFide");
    const shortcuts = [
        { hours: 1, title: t("plans.lastMinute.title"), text: t("plans.lastMinute.descriptionText") },
        { hours: 6, title: t("plans.scenarios6h.title"), text: t("plans.scenarios6h.descriptionText") },
        { hours: 10, title: t("plans.intensive.title"), text: t("plans.intensive.descriptionText") },
    ];
    const dict = {
        hour: slider("slider.hours.single"),
        hours: slider("slider.hours.plural"),
        purchased1: slider("purchasedLessons1"),
        purchased2: slider("purchasedLessons2"),
        connect: slider("connectLink"),
        chooseOne: slider("ctaChooseOneHour"),
        maxReached: slider("ctaMaxReached"),
    };

    return (
        <section className="pc-section pc-pricing" id="pc-formules">
            <div className="pc-wrap">
                <header className="pc-head">
                    <h2 className="pc-h2">{page.rich("offersTitle.text", richTitle)}</h2>
                    <p className="pc-lead">{page("offersSubtitle")}</p>
                </header>
                <HoursBoard copy={copy.pricing} dict={dict} shortcuts={shortcuts} callbackPath={callbackPath} />
                <p className="pc-hint">
                    {t("contactHint.text")}{" "}
                    <a className="pc-link" href="#pc-contact">
                        {t("contactHint.cta")}
                    </a>
                    .
                </p>

                <div className="pc-mix">
                    <p className="pc-mix-sum" aria-hidden>
                        <span>{copy.pricing.mixA}</span>
                        <Plus size={22} />
                        <span>{copy.pricing.mixB}</span>
                    </p>
                    <div className="pc-mix-text">
                        <h3 className="pc-h3">{t("mix.title")}</h3>
                        <p>{t("mix.description")}</p>
                        <ul>
                            {(["1", "2", "3"] as const).map((n) => (
                                <li key={n}>
                                    <Check size={16} aria-hidden />
                                    {t(`mix.bullets.${n}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <Link className="pc-btn is-line" href="/fide/pack-fide">
                        {t("mix.cta")}
                        <ArrowRight size={20} aria-hidden />
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ───────── À quoi ressemble un cours ───────── */
export function Lesson({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.HowClassLook");
    const parts = [
        { key: "oralProduction", Icon: Mic },
        { key: "listeningReading", Icon: Headphones },
        { key: "homeworkExercises", Icon: PencilLine },
    ] as const;

    return (
        <section className="pc-section pc-lesson" id="pc-cours">
            <div className="pc-wrap">
                <h2 className="pc-h2">
                    {t.rich("title1", richTitle)} {t.rich("title2", richTitle)}
                </h2>
                <div className="pc-lesson-grid">
                    <figure className="pc-lesson-film">
                        <LessonVideo videoKey={t("videoKey")} poster={t("posterImage")} subtitles="fide/apercu-d-une-classe.vtt" label={copy.lesson.play} />
                        <figcaption>{t.rich("videoDescription", { ...rich, ...tags(bold, "hs") })}</figcaption>
                    </figure>
                    <ol className="pc-parts" aria-label={copy.lesson.order}>
                        {parts.map(({ key, Icon }) => (
                            <li key={key}>
                                <i>
                                    <Icon size={24} aria-hidden />
                                </i>
                                <div>
                                    <h3>{t(`steps.${key}.title`)}</h3>
                                    <p>{t(`steps.${key}.description`)}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}

/* ───────── Les avis : des messages d'élèves ───────── */
export function Reviews({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.ReviewsFide");
    const labels = {
        ...copy.reviews,
        score: t("circularProgress.score"),
        lessons: t("circularProgress.lessons"),
        // Le texte du dictionnaire garde ses repères : le mur les remplace pour chaque élève.
        progress: t.raw("circularProgress.progress") as string,
        full: t("seeFullComment"),
    };

    return (
        <section className="pc-section pc-reviews" id="pc-avis">
            <div className="pc-wrap">
                <header className="pc-head">
                    <h2 className="pc-h2">{t.rich("title", richTitle)}</h2>
                    <p className="pc-lead">{t("description")}</p>
                </header>
                <ReviewsWall labels={labels} />
            </div>
        </section>
    );
}

/* ───────── Le contact : l'entretien, ou un message ───────── */
export function Contact({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.ContactForFideCourses");
    const button = useTranslations("Fide.HeroFide");
    const f = (key: string) => t(`ContactFideForm.${key}`);
    const options = (group: string, keys: string[]) => keys.map((key) => f(`${group}.${key}`));
    const messages = {
        subtitle: f("subtitle"),
        objectif: f("objectifPlaceholder"),
        objectifOptions: options("objectifOptions", ["preparationFide", "naturalisation"]),
        niveauActuel: f("niveauActuelPlaceholder"),
        niveauActuelOptions: options("niveauActuelOptions", ["a0", "a1", "a2", "b1", "unknown"]),
        niveauSouhaite: f("niveauSouhaitePlaceholder"),
        niveauSouhaiteOptions: options("niveauSouhaiteOptions", ["a1", "a2", "b1", "unknown"]),
        message: f("specificRequestPlaceholder"),
        email: f("emailPlaceholder"),
        emailLabel: copy.contact.emailLabel,
        button: f("button"),
        success: f("successMessage"),
        error: f("errorMessage"),
        sent: copy.contact.sent,
        again: copy.contact.again,
        path: copy.contact.path,
    };

    return (
        <section className="pc-section pc-contact" id="pc-contact">
            <div className="pc-wrap pc-contact-grid">
                <div className="pc-contact-text">
                    <h2 className="pc-h2">{t.rich("title", richTitle)}</h2>
                    <p className="pc-lead">{t.rich("description1", rich)}</p>
                    <div className="pc-meet">
                        <BookFirstMeeting label={button("buttonPrimary")} />
                    </div>
                    <Image src={ART.plan.src} width={ART.plan.width} height={ART.plan.height} alt={copy.contact.imageAlt} sizes="(min-width: 900px) 380px, 80vw" />
                </div>
                <span className="pc-or">{t("or")}</span>
                <PlanForm messages={messages} />
            </div>
        </section>
    );
}

/* ───────── Les questions ───────── */
export function Faq() {
    const page = useTranslations("Fide.PrivateCoursesPage");
    const t = useTranslations("Fide.PrivateCoursesFaq");
    const item = (key: string) => (name: string) => t(`items.${key}.${name}`);
    const calendly = (label: string) => (
        <LinkArrow url={CALENDLY} className="pc-faq-link">
            {label}
        </LinkArrow>
    );
    const items: { key: string; body: ReactNode }[] = [
        { key: "audience", body: <p>{item("audience")("content")}</p> },
        { key: "online", body: <p>{item("online")("content")}</p> },
        {
            key: "hours",
            body: (
                <>
                    <p>{item("hours")("contentLine1")}</p>
                    <p>{item("hours")("contentLine2")}</p>
                    {calendly(item("hours")("cta"))}
                </>
            ),
        },
        { key: "quickBooking", body: <p>{item("quickBooking")("content")}</p> },
        {
            key: "pack",
            body: (
                <>
                    <p>{item("pack")("content")}</p>
                    <LinkArrow url="/fide/pack-fide" target="_self" className="pc-faq-link">
                        {item("pack")("cta")}
                    </LinkArrow>
                </>
            ),
        },
        { key: "afterLesson", body: <p>{item("afterLesson")("content")}</p> },
        {
            key: "getStarted",
            body: (
                <>
                    <p>{item("getStarted")("contentLine1")}</p>
                    <p>{item("getStarted")("contentLine2")}</p>
                    {calendly(item("getStarted")("ctaPrimary"))}
                    <LinkArrow url="#pc-contact" target="_self" className="pc-faq-link">
                        {item("getStarted")("ctaSecondary")}
                    </LinkArrow>
                </>
            ),
        },
    ];

    return (
        <section className="pc-section pc-faq" id="pc-faq">
            <div className="pc-wrap pc-faq-grid">
                <header className="pc-head">
                    <h2 className="pc-h2">{page.rich("faqTitle.text", richTitle)}</h2>
                    <p className="pc-lead">{page("faqSubtitle")}</p>
                </header>
                <div className="pc-faq-list">
                    {items.map(({ key, body }, index) => (
                        <details key={key} open={index === 0}>
                            <summary>
                                {item(key)("title")}
                                <i aria-hidden>
                                    <Plus size={20} />
                                </i>
                            </summary>
                            <div>{body}</div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────── La suite ───────── */
export function NextSteps({ copy }: { copy: CoursesCopy }) {
    const t = useTranslations("Fide.PrivateCoursesNextSteps");
    const cards = [
        { key: "pack", href: "/fide/pack-fide", art: ART.pack, alt: copy.next.packAlt },
        { key: "mockExams", href: "/fide/mock-exams", art: ART.exams, alt: copy.next.examsAlt },
    ] as const;

    return (
        <section className="pc-section pc-next" id="pc-suite">
            <div className="pc-wrap">
                <header className="pc-head">
                    <h2 className="pc-h2">{t.rich("title", richTitle)}</h2>
                    <p className="pc-lead">{t("subtitle")}</p>
                </header>
                <div className="pc-next-grid">
                    {cards.map(({ key, href, art, alt }) => (
                        <Link key={key} href={href} className="pc-next-card" data-kind={key}>
                            <div>
                                <h3 className="pc-h3">{t(`${key}.title`)}</h3>
                                <p>{t(`${key}.description`)}</p>
                                <span className="pc-go">
                                    {t(`${key}.cta`)}
                                    <ArrowRight size={20} aria-hidden />
                                </span>
                            </div>
                            <Image src={art.src} width={art.width} height={art.height} alt={alt} sizes="(min-width: 900px) 260px, 40vw" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

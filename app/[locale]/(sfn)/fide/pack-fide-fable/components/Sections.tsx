import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
    ArrowDown,
    ArrowRight,
    BookOpenCheck,
    Check,
    GraduationCap,
    Infinity as InfinityIcon,
    ListVideo,
    Lock,
    MessageCircleQuestion,
    Minus,
    Plus,
    RefreshCw,
    Repeat2,
    Smartphone,
    Target,
    Zap,
} from "lucide-react";
import type { Locale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { ContactFideForm } from "../../components/ContactFideForm";
import type { CompareRow, PackCopy } from "../copy";
import { ART } from "./art";
import { Compiler } from "./Compiler";
import { LessonPreview } from "./LessonPreview";
import { PenArrow, PenCircle } from "./PenStrokes";
import { Plans } from "./Plans";
import { PresentationVideo } from "./PresentationVideo";
import { Programme } from "./Programme";
import { ReviewsRail } from "./ReviewsRail";

const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;
// Dans les dictionnaires, le mot surligné d'un titre est balisé <hs1> à <hs6>.
const rich = { hs1: mark, hs2: mark, hs3: mark, hs4: mark, hs5: mark, hs6: mark, br: () => <br /> };

/** Un titre dont le mot du milieu passe au surligneur. */
function Marked({ parts }: { parts: readonly string[] }) {
    return (
        <>
            {parts[0]}
            <mark>{parts[1]}</mark>
            {parts[2]}
        </>
    );
}

export function Hero({ copy }: { copy: PackCopy }) {
    const t = useTranslations("Fide.PackFideHero");
    // Deux dessins nettement différents : la leçon à l'écran, puis l'examen en face à face.
    const art = [ART.learn, ART.exam];
    const targets = ["#pk-apprendre", "#pk-entrainer"];

    return (
        <section className="pk-hero">
            <div className="pk-wrap">
                <div className="pk-hero-top">
                    <h1 className="pk-h1">{t.rich("title", rich)}</h1>
                    <div className="pk-hero-side">
                        <p className="pk-lead">{copy.hero.lead}</p>
                        <div className="pk-hero-cta">
                            <a className="pk-btn is-main" href="#pk-tarifs">
                                {copy.hero.ctaPlans}
                                <ArrowDown size={19} aria-hidden />
                            </a>
                            <a className="pk-btn is-line" href="#pk-programme">
                                <ListVideo size={19} aria-hidden />
                                {copy.hero.ctaProgramme}
                            </a>
                        </div>
                    </div>
                </div>

                <div className="pk-route">
                    {copy.hero.stages.map((stage, i) => (
                        <a key={stage.plan} className={`pk-stage ${i ? "is-exam" : "is-learn"}`} href={targets[i]}>
                            <span className="pk-stage-text">
                                <span className="pk-stage-verb">
                                    <i>{i + 1}</i>
                                    <span>
                                        <b>{stage.verb}</b> {stage.what}
                                    </span>
                                </span>
                                <span className="pk-stage-plan">
                                    <strong>{stage.plan}</strong>
                                    <em>
                                        <PenCircle stretch />
                                        {stage.price}
                                    </em>
                                </span>
                                <span className="pk-stage-line">{stage.line}</span>
                                {"included" in stage && (
                                    <span className="pk-stage-incl">
                                        <Plus size={14} strokeWidth={3.2} aria-hidden />
                                        {stage.included}
                                    </span>
                                )}
                                <span className="pk-stage-go">
                                    {stage.go}
                                    <ArrowDown size={17} aria-hidden />
                                </span>
                            </span>
                            <Image className="pk-stage-art" src={art[i].src} alt="" width={art[i].width} height={art[i].height} priority sizes="(min-width: 1000px) 330px, 56vw" />
                        </a>
                    ))}
                    <span className="pk-route-then" aria-hidden>
                        <PenArrow />
                        {copy.hero.then}
                    </span>
                </div>
            </div>
        </section>
    );
}

export function Method({ copy }: { copy: PackCopy }) {
    const t = useTranslations("Fide.PackFideWhatIs");
    const tones = ["purple", "mint", "blue"];

    return (
        <section className="pk-section pk-method" id="pk-methode">
            <div className="pk-wrap pk-method-grid">
                <div>
                    <h2 className="pk-h2" data-pk-reveal>
                        <Marked parts={copy.method.title} />
                    </h2>
                    <ul className="pk-bullets">
                        {copy.method.bullets.map(([before, strong, after], i) => (
                            <li key={strong} className={`is-${tones[i]}`} data-pk-reveal style={{ "--pk-i": i } as CSSProperties}>
                                <i aria-hidden />
                                <p>
                                    {before}
                                    <b>{strong}</b>
                                    {after}
                                </p>
                            </li>
                        ))}
                    </ul>
                    <dl className="pk-proof" data-pk-reveal>
                        <div>
                            <dt>300+</dt>
                            <dd>{copy.method.learners}</dd>
                        </div>
                        <div>
                            <dt>98&nbsp;%</dt>
                            <dd>{copy.method.success}</dd>
                        </div>
                    </dl>
                </div>
                <figure className="pk-video-zone" data-pk-reveal>
                    <PresentationVideo videoKey="fide/videopresentation-soustitres-encode.mp4" poster="/images/fide-presentation-thumbnail.webp" label={copy.method.play} />
                    <figcaption>
                        <Image src="/images/yoh-coussot-red-small.png" alt="" width={44} height={44} />
                        {copy.method.teacher} · {t("videoSubtitle")}
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}

/** L'en-tête d'une étape : son numéro, son titre, et le pack qui la porte avec son prix. */
function ChapterHead({ num, title, lead, plan, price }: { num: number; title: readonly string[]; lead: string; plan: string; price: string }) {
    return (
        <header className="pk-chapter-head" data-pk-reveal>
            <span className="pk-chapter-num" aria-hidden>
                {num}
            </span>
            <div>
                <h2 className="pk-h2">
                    <Marked parts={title} />
                </h2>
                <p className="pk-lead">{lead}</p>
            </div>
            <p className="pk-tag">
                <b>{plan}</b>
                <span>
                    <PenCircle stretch />
                    {price}
                </span>
            </p>
        </header>
    );
}

type LearnProps = { copy: PackCopy; locale: Locale; sommaire: FidePackSommaire; lessons: number; hours: number };

export function Learn({ copy, locale, sommaire, lessons, hours }: LearnProps) {
    const icons = [ListVideo, BookOpenCheck, Repeat2, Target, MessageCircleQuestion];
    const programme = copy.learn.programme;

    return (
        <section className="pk-section pk-chapter is-learn" id="pk-apprendre">
            <div className="pk-wrap">
                <ChapterHead num={1} title={copy.learn.title} lead={copy.learn.lead} plan={copy.learn.plan} price={copy.learn.price} />

                <div className="pk-chapter-grid">
                    <div className="pk-chapter-stage" data-pk-reveal>
                        <LessonPreview copy={copy.lesson} />
                    </div>
                    <div data-pk-reveal style={{ "--pk-i": 1 } as CSSProperties}>
                        <h3 className="pk-h3">{copy.learn.listTitle}</h3>
                        <ul className="pk-list">
                            {copy.learn.list.map((item, i) => {
                                const Icon = icons[i];
                                return (
                                    <li key={item.title}>
                                        <span>
                                            <Icon size={21} aria-hidden />
                                        </span>
                                        <p>
                                            <b>{item.title}</b>
                                            {item.text}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                        <a className="pk-btn is-dark" href="#pk-tarifs">
                            {copy.learn.cta}
                            <ArrowRight size={19} aria-hidden />
                        </a>
                    </div>
                </div>

                <div className="pk-programme" id="pk-programme" data-pk-reveal>
                    <header>
                        <h3 className="pk-h3">{programme.title}</h3>
                        {lessons > 0 && (
                            <p className="pk-programme-count">
                                <b>{lessons}</b> {programme.lessons}
                                {hours > 0 && (
                                    <>
                                        <i aria-hidden />
                                        <b>{hours}</b> {programme.hours}
                                    </>
                                )}
                            </p>
                        )}
                        <p>{programme.free}</p>
                    </header>
                    <Programme locale={locale} sommaire={sommaire} />
                </div>
            </div>
        </section>
    );
}

/** La feuille de résultat d'un examen blanc : deux niveaux entourés au stylo, le verdict et le cachet. */
function ResultSheet({ sheet }: { sheet: PackCopy["draw"]["sheet"] }) {
    return (
        <div className="pk-sheet" aria-hidden>
            <small>{sheet.label}</small>
            <div>
                <p>
                    <span className="pk-grade">
                        <PenCircle />
                        B1
                    </span>
                    <b>{sheet.oral}</b>
                </p>
                <p>
                    <span className="pk-grade">
                        <PenCircle />
                        A2
                    </span>
                    <b>{sheet.written}</b>
                </p>
            </div>
            <span>
                <Check size={15} strokeWidth={3.2} />
                {sheet.verdict}
            </span>
            <em>{sheet.stamp}</em>
        </div>
    );
}

export function Train({ copy }: { copy: PackCopy }) {
    const partArt = [ART.speaking, ART.listening, ART.writing];
    // Le premier « plus » est montré par la feuille de résultat, les autres par un dessin.
    const extraArt = [null, ART.aiSpeaking, ART.plan, ART.beginner];

    return (
        <section className="pk-section pk-chapter is-exam" id="pk-entrainer">
            <div className="pk-wrap">
                <ChapterHead num={2} title={copy.train.title} lead={copy.train.lead} plan={copy.train.plan} price={copy.train.price} />

                <div className="pk-chapter-grid is-flip">
                    <div data-pk-reveal>
                        <h3 className="pk-h3">{copy.train.listTitle}</h3>
                        <ul className="pk-parts">
                            {copy.train.parts.map((part, i) => (
                                <li key={part.name}>
                                    <Image src={partArt[i].src} alt="" width={partArt[i].width} height={partArt[i].height} sizes="120px" />
                                    <p>
                                        <b>{part.name}</b>
                                        {part.text}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="pk-chapter-stage is-draw" data-pk-reveal style={{ "--pk-i": 1 } as CSSProperties}>
                        <Image className="pk-draw-art" src={ART.draw.src} alt="" width={ART.draw.width} height={ART.draw.height} sizes="300px" />
                        <Compiler copy={copy.draw} />
                    </div>
                </div>

                <ul className="pk-extras">
                    {copy.train.extras.map((item, i) => {
                        const art = extraArt[i];
                        return (
                            <li key={item.title} data-pk-reveal style={{ "--pk-i": i } as CSSProperties}>
                                <div className="pk-extra-art">
                                    {art ? <Image src={art.src} alt="" width={art.width} height={art.height} sizes="(min-width: 1000px) 250px, (min-width: 700px) 44vw, 70vw" /> : <ResultSheet sheet={copy.draw.sheet} />}
                                </div>
                                <b>{item.title}</b>
                                <p>{item.text}</p>
                            </li>
                        );
                    })}
                </ul>

                <div className="pk-center" data-pk-reveal>
                    <a className="pk-btn is-dark" href="#pk-tarifs">
                        {copy.train.cta}
                        <ArrowRight size={19} aria-hidden />
                    </a>
                </div>
            </div>
        </section>
    );
}

/** Le bandeau défilant, en ruban de surligneur plutôt qu'en bande noire. */
export function Tape() {
    const t = useTranslations("Fide.MarqueePackFideContent");
    const items = [
        { Icon: InfinityIcon, label: t("lifetime") },
        { Icon: RefreshCw, label: t("updates") },
        { Icon: GraduationCap, label: t("fullTraining") },
        { Icon: Smartphone, label: t("flexible") },
    ];
    const group = (hidden: boolean) => (
        <ul aria-hidden={hidden || undefined}>
            {[...items, ...items].map(({ Icon, label }, i) => (
                <li key={i}>
                    <Icon size={26} aria-hidden />
                    {label}
                </li>
            ))}
        </ul>
    );

    return (
        <div className="pk-tape">
            <div>
                {group(false)}
                {group(true)}
            </div>
        </div>
    );
}

function Cell({ value, yes, no }: { value: CompareRow["classique"]; yes: string; no: string }) {
    if (value === true)
        return (
            <span className="pk-cell is-yes">
                <Check size={15} strokeWidth={3.2} aria-hidden />
                <span className="pk-sr">{yes}</span>
            </span>
        );
    if (value === false)
        return (
            <span className="pk-cell is-no">
                <Minus size={15} strokeWidth={3} aria-hidden />
                <span className="pk-sr">{no}</span>
            </span>
        );
    return <span className="pk-cell">{value}</span>;
}

type PricingProps = { copy: PackCopy; classiquePrice: string; classiqueOld?: string; checkoutUrl: string };

export function Pricing({ copy, classiquePrice, classiqueOld, checkoutUrl }: PricingProps) {
    const t = useTranslations("Fide.PackFidePricing");
    const plans = copy.plans;
    const reassure = [Lock, Zap, InfinityIcon];

    return (
        <section className="pk-section pk-pricing" id="pk-tarifs">
            <div className="pk-wrap">
                <header className="pk-head is-center" data-pk-reveal>
                    <h2 className="pk-h2">
                        <Marked parts={plans.title} />
                    </h2>
                    <p className="pk-lead">{plans.lead}</p>
                </header>

                <Plans copy={plans} classiquePrice={classiquePrice} classiqueOld={classiqueOld} premiumPrice={copy.train.price} checkoutUrl={checkoutUrl} />

                <p className="pk-bridge" data-pk-reveal>
                    <b>{plans.bridge.title}</b> {plans.bridge.text}
                </p>

                <div className="pk-compare" data-pk-reveal>
                    <table>
                        <caption>{plans.compare.title}</caption>
                        <thead>
                            <tr>
                                <td />
                                <th scope="col">
                                    {plans.classique.name}
                                    <small>{classiquePrice}</small>
                                </th>
                                <th scope="col" className="is-premium">
                                    {plans.premium.name}
                                    <small>{copy.train.price}</small>
                                </th>
                            </tr>
                        </thead>
                        {plans.compare.groups.map((group, g) => (
                            <tbody key={group.name}>
                                <tr className="pk-compare-group">
                                    <th scope="colgroup" colSpan={3}>
                                        <i>{g + 1}</i>
                                        {group.name}
                                    </th>
                                </tr>
                                {group.rows.map((row) => (
                                    <tr key={row.label}>
                                        <th scope="row">{row.label}</th>
                                        <td>
                                            <Cell value={row.classique} yes={plans.compare.yes} no={plans.compare.no} />
                                        </td>
                                        <td className="is-premium">
                                            <Cell value={row.premium} yes={plans.compare.yes} no={plans.compare.no} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        ))}
                    </table>
                </div>

                <div className="pk-options" data-pk-reveal>
                    <Link href="/fide/mock-exams" className="pk-option">
                        <p>
                            <b>{plans.single.title}</b>
                            {plans.single.text}
                        </p>
                        <span>
                            {plans.single.cta}
                            <ArrowRight size={18} aria-hidden />
                        </span>
                    </Link>
                    <Link href="/fide/private-courses" className="pk-option">
                        <p>
                            <b>{t("privateTitle")}</b>
                            {t("privateDescription")}
                        </p>
                        <span>
                            {t("privateCta")}
                            <ArrowRight size={18} aria-hidden />
                        </span>
                    </Link>
                </div>

                <ul className="pk-reassure" data-pk-reveal>
                    {plans.reassure.map((label, i) => {
                        const Icon = reassure[i];
                        return (
                            <li key={label}>
                                <Icon size={18} aria-hidden />
                                {label}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

export function Reviews({ copy }: { copy: PackCopy }) {
    const t = useTranslations("Fide.ReviewsFide");

    return (
        <section className="pk-section pk-reviews" id="pk-avis">
            <div className="pk-wrap">
                <header className="pk-head" data-pk-reveal>
                    <h2 className="pk-h2">
                        <Marked parts={copy.reviews.title} />
                    </h2>
                    <p className="pk-lead">{t("description")}</p>
                </header>
            </div>
            <ReviewsRail labels={copy.reviews} />
        </section>
    );
}

export function Contact({ copy }: { copy: PackCopy }) {
    const t = useTranslations("Fide.ContactForFideCourses");
    const tButton = useTranslations("Fide.HeroFide");
    const tBand = useTranslations("Fide.ContactForFide");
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
        <section className="pk-section pk-contact-section" id="ContactForFIDECourses">
            <div className="pk-wrap">
                <div className="pk-contact" data-pk-reveal>
                    <div className="pk-contact-text">
                        <h2 className="pk-h2">{t.rich("title", rich)}</h2>
                        <p className="pk-lead">{copy.contact.lead}</p>
                        <p>{tBand("description")}</p>
                        <BookFirstMeeting label={tButton("buttonPrimary")} className="pk-contact-cta" />
                        <Image src={ART.teacher.src} alt="" width={ART.teacher.width} height={ART.teacher.height} sizes="(min-width: 1000px) 340px, 70vw" />
                    </div>
                    <div className="pk-form">
                        <p className="pk-form-or">{t("or")}</p>
                        <ContactFideForm messages={messages} />
                    </div>
                </div>
            </div>
        </section>
    );
}

export function Faq({ copy }: { copy: PackCopy }) {
    const t = useTranslations("Fide.PackFidePage.faq");
    const link = (href: string) =>
        function FaqLink(chunks: ReactNode) {
            return <Link href={href}>{chunks}</Link>;
        };
    const items: { title: string; content: ReactNode }[] = [
        { title: copy.faq.difference.title, content: copy.faq.difference.content },
        { title: copy.faq.upgrade.title, content: copy.faq.upgrade.content },
        { title: copy.faq.fromZero.title, content: copy.faq.fromZero.content },
        { title: t("items.combine.title"), content: t.rich("items.combine.contentRich", { link: link("/fide/private-courses") }) },
        { title: t("items.freeOption.title"), content: t.rich("items.freeOption.contentRich", { link: link("/fide/videos") }) },
        { title: t("items.speaking.title"), content: t.rich("items.speaking.contentRich", { mock: link("/fide/mock-exams"), private: link("/fide/private-courses") }) },
    ];

    return (
        <section className="pk-section pk-faq" id="pk-questions">
            <div className="pk-wrap pk-faq-grid">
                <header className="pk-head" data-pk-reveal>
                    <h2 className="pk-h2">{t.rich("title", rich)}</h2>
                    <p className="pk-lead">{t("subtitle")}</p>
                    <Image src={ART.questions.src} alt="" width={ART.questions.width} height={ART.questions.height} sizes="300px" />
                </header>
                <div className="pk-faq-list" data-pk-reveal>
                    {items.map((item, i) => (
                        <details key={item.title} name="pk-faq" open={i === 0}>
                            <summary>
                                {item.title}
                                <span>
                                    <Plus size={20} aria-hidden />
                                </span>
                            </summary>
                            <p>{item.content}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function NextSteps() {
    const t = useTranslations("Fide.PackFideNextSteps");
    const cards = [
        { key: "mockExams", href: "/fide/mock-exams", tone: "yellow", art: ART.train },
        { key: "privateCourses", href: "/fide/private-courses", tone: "blue", art: ART.teacher },
    ] as const;

    return (
        <section className="pk-section pk-next">
            <div className="pk-wrap">
                <header className="pk-head is-center" data-pk-reveal>
                    <h2 className="pk-h2">{t.rich("title", rich)}</h2>
                    <p className="pk-lead">{t("subtitle")}</p>
                </header>
                <div className="pk-next-grid">
                    {cards.map(({ key, href, tone, art }) => (
                        <Link key={key} href={href} className={`pk-next-card is-${tone}`} data-pk-reveal>
                            <div>
                                <h3 className="pk-h3">{t(`${key}.title`)}</h3>
                                <p>{t(`${key}.description`)}</p>
                                <span className="pk-next-go">
                                    {t(`${key}.cta`)}
                                    <i>
                                        <ArrowRight size={20} aria-hidden />
                                    </i>
                                </span>
                            </div>
                            <Image src={art.src} alt={t(`${key}.imageAlt`)} width={art.width} height={art.height} sizes="(min-width: 800px) 280px, 60vw" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

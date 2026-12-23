import Image from "next/image";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
    ArrowRight,
    Check,
    ClipboardCheck,
    Clock3,
    FileText,
    Headphones,
    Hourglass,
    Laptop,
    Layers,
    Lock,
    MessageCircle,
    MessagesSquare,
    Mic,
    PenLine,
    Plus,
    ShieldCheck,
    Target,
    UserRoundCheck,
    Zap,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { MockExamCheckoutCTA } from "../../mock-exams/components/checkout/MockExamCheckoutCTA";
import { mockExamFaqItemKeys } from "../../mock-exams/faqItemKeys";
import type { FableCopy } from "../copy";
import { PenCircle } from "./PenCircle";
import { PresentationVideo } from "./PresentationVideo";
import { ListeningPreview, ReadWritePreview, SpeakingPreview } from "./Previews";
import { ReviewsRail } from "./ReviewsRail";

const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;
// Dans les dictionnaires, le mot surligné d'un titre est balisé <hs1> à <hs6>.
const rich = { hs1: mark, hs2: mark, hs3: mark, hs4: mark, hs5: mark, hs6: mark, br: () => <br /> };

type BuyLabels = { cta: string; ctaUseCredit: string; ctaDisabled: string; disabledHasCredit: string; disabledNoTemplates: string };
function Buy({ labels, wide }: { labels: BuyLabels; wide?: boolean }) {
    const size = wide ? " is-wide" : "";
    return (
        <MockExamCheckoutCTA
            labels={labels}
            containerClassName="eb-buy"
            ctaClassName={`eb-btn is-main${size}`}
            useCreditClassName={`eb-btn is-main${size}`}
            disabledClassName={`eb-btn is-off${size}`}
            disabledMessageClassName="eb-buy-note"
        />
    );
}

const facts = [
    { key: "format", Icon: Clock3, tone: "blue" },
    { key: "score", Icon: ClipboardCheck, tone: "yellow" },
    { key: "level", Icon: Target, tone: "pink" },
    { key: "expert", Icon: UserRoundCheck, tone: "mint" },
] as const;

export function Hero({ copy }: { copy: FableCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Hero");
    const words = t("titlePrefix").split(" ");
    const last = words.pop();

    return (
        <section className="eb-hero">
            <div className="eb-wrap eb-hero-grid">
                <div className="eb-hero-text">
                    <p className="eb-kicker">
                        <i />
                        {copy.kicker}
                    </p>
                    <h1 className="eb-h1">
                        {words.join(" ")} <mark>{last}</mark>
                    </h1>
                    <p className="eb-lead">{t("subtitle")}</p>
                    <div className="eb-hero-buy">
                        <div className="eb-price">
                            <p className="eb-price-tags">
                                <span>{t("discoveryBadge")}</span>
                                <span className="is-hot">{t("discountBadge")}</span>
                            </p>
                            <p className="eb-price-line">
                                <b>20 CHF</b>
                                <span>
                                    {t("oldPricePrefix")} <s>50 CHF</s>
                                </span>
                            </p>
                        </div>
                        <Buy
                            labels={{
                                cta: t("cta"),
                                ctaUseCredit: t("ctaUseCredit"),
                                ctaDisabled: t("ctaDisabled"),
                                disabledHasCredit: t("disabled.hasCredit"),
                                disabledNoTemplates: t("disabled.noTemplates"),
                            }}
                        />
                    </div>
                    <ul className="eb-hero-meta">
                        <li>
                            <Hourglass size={18} aria-hidden />
                            {copy.meta.duration}
                        </li>
                        <li>
                            <Laptop size={18} aria-hidden />
                            {copy.meta.online}
                        </li>
                        <li>
                            <Zap size={18} aria-hidden />
                            {copy.meta.result}
                        </li>
                    </ul>
                </div>

                <div className="eb-stage">
                    <div className="eb-stage-box">
                        <Image src="/images/fide/dashboard/examen-blanc.webp" alt={t("imageAlt")} width={800} height={571} priority sizes="(min-width: 1000px) 560px, 92vw" />
                    </div>
                    <div className="eb-chip" aria-hidden>
                        <span>
                            <Mic size={17} />
                        </span>
                        <em>
                            {[52, 88, 40, 100, 64, 80, 36, 72].map((height, i) => (
                                <i key={i} style={{ height: `${height}%`, animationDelay: `${-i * 0.13}s` }} />
                            ))}
                        </em>
                        0:24
                    </div>
                    <div className="eb-sheet" aria-hidden>
                        <small>{copy.sheet.label}</small>
                        <div>
                            <p className="is-ok">
                                <span className="eb-grade">
                                    <PenCircle />
                                    B1
                                </span>
                                <b>{copy.sheet.oral}</b>
                            </p>
                            <p>
                                <span className="eb-grade">
                                    <PenCircle />
                                    A2
                                </span>
                                <b>{copy.sheet.written}</b>
                            </p>
                        </div>
                        <span>
                            <Check size={15} strokeWidth={3.2} />
                            {copy.sheet.reached}
                        </span>
                    </div>
                </div>
            </div>

            <ul className="eb-wrap eb-facts">
                {facts.map(({ key, Icon, tone }) => (
                    <li key={key} data-eb-reveal>
                        <span className={`eb-tile is-${tone}`}>
                            <Icon size={22} aria-hidden />
                        </span>
                        <b>{t(`cards.${key}.title`)}</b>
                        <p>{t(`cards.${key}.text`)}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Tests({ copy }: { copy: FableCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Tests");
    const parts = [
        { key: "speaking", tone: "blue", Icon: MessagesSquare, art: "/images/fide/mock-exams-fable/parler.webp", size: [800, 766], preview: <SpeakingPreview name={t("cards.speaking.title")} copy={copy.speaking} /> },
        { key: "listening", tone: "mint", Icon: Headphones, art: "/images/fide/dashboard/ecouter.webp", size: [800, 800], preview: <ListeningPreview name={t("cards.listening.title")} copy={copy.listening} /> },
        { key: "readWrite", tone: "purple", Icon: PenLine, art: "/images/fide/lessons/scenarios-types-fide-ecrit-a2.webp", size: [567, 636], preview: <ReadWritePreview name={t("cards.readWrite.title")} copy={copy.readWrite} /> },
    ] as const;

    return (
        <section className="eb-section eb-tests" id="eb-epreuves">
            <div className="eb-wrap">
                <header className="eb-head is-split" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <div>
                        <p className="eb-lead">{t("subtitle")}</p>
                        <ul className="eb-checks">
                            {(["structure", "guided", "detailed"] as const).map((key) => (
                                <li key={key}>
                                    <Check size={15} strokeWidth={3.2} aria-hidden />
                                    {t(`checks.${key}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </header>

                <div className="eb-parts">
                    {parts.map(({ key, tone, Icon, art, size, preview }, i) => (
                        <article key={key} className={`eb-part is-${tone}`} style={{ "--eb-i": i } as React.CSSProperties}>
                            <div className="eb-part-text">
                                <p className="eb-part-num">
                                    <span>0{i + 1}</span>
                                    <Icon size={26} aria-hidden />
                                </p>
                                <h3 className="eb-part-title">{t(`cards.${key}.title`)}</h3>
                                <dl className="eb-compare">
                                    <div>
                                        <dt>{t("cards.inFideTest")}</dt>
                                        <dd>{t(`cards.${key}.testText`)}</dd>
                                    </div>
                                    <div className="is-app">
                                        <dt>{t("cards.inApp")}</dt>
                                        <dd>{t(`cards.${key}.appText`)}</dd>
                                    </div>
                                </dl>
                            </div>
                            <div className={`eb-part-stage is-${key}`} aria-hidden>
                                <Image className="eb-part-art" src={art} alt="" width={size[0]} height={size[1]} sizes="(min-width: 1000px) 260px, 40vw" />
                                {preview}
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Online({ copy }: { copy: FableCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Online");

    return (
        <section className="eb-section eb-online" id="eb-en-ligne">
            <div className="eb-wrap">
                <header className="eb-head is-center" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <p className="eb-lead">{t("subtitle")}</p>
                </header>

                <div className="eb-video-zone" data-eb-reveal>
                    <PresentationVideo videoKey="mock-exams/videos-presentation/presentation-page-mock-exam.mp4" poster="/images/thumbnail-mock-exam.webp" label={copy.video.play} />
                </div>

                <ol className="eb-steps">
                    {(["step1", "step2", "step3"] as const).map((key, i) => (
                        <li key={key} data-eb-reveal style={{ "--eb-i": i } as React.CSSProperties}>
                            <span className="eb-step-mark">{i + 1}</span>
                            <h3>{t(`steps.${key}.title`)}</h3>
                            <p>{t(`steps.${key}.text`)}</p>
                        </li>
                    ))}
                </ol>

                <div className="eb-center" data-eb-reveal>
                    <Buy
                        labels={{
                            cta: t("cta"),
                            ctaUseCredit: t("ctaUseCredit"),
                            ctaDisabled: t("ctaDisabled"),
                            disabledHasCredit: t("disabled.hasCredit"),
                            disabledNoTemplates: t("disabled.noTemplates"),
                        }}
                    />
                </div>
            </div>
        </section>
    );
}

export function Reviews({ copy }: { copy: FableCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Reviews");

    return (
        <section className="eb-section eb-reviews-section" id="eb-avis">
            <div className="eb-wrap">
                <header className="eb-head" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <p className="eb-lead">{t("subtitle")}</p>
                </header>
            </div>
            <ReviewsRail labels={copy.reviews} />
        </section>
    );
}

/** Le bandeau défilant, en ruban de surligneur plutôt qu'en bande noire. */
export function Tape() {
    const t = useTranslations("Fide.MockExamsPage.Marquee");
    const items = [
        { Icon: Layers, label: t("completeTest") },
        { Icon: ShieldCheck, label: t("fideFormat") },
        { Icon: FileText, label: t("pdfVideos") },
        { Icon: UserRoundCheck, label: t("teacherFeedback") },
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
        <div className="eb-tape">
            <div>
                {group(false)}
                {group(true)}
            </div>
        </div>
    );
}

export function Offer({ copy }: { copy: FableCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Offer");

    return (
        <section className="eb-section eb-offer" id="eb-tarif">
            <div className="eb-wrap">
                <header className="eb-head is-center" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <p className="eb-lead">{t("subtitle")}</p>
                </header>

                <div className="eb-ticket-wrap" data-eb-reveal>
                    <div className="eb-ticket">
                        <div className="eb-ticket-in">
                            <div className="eb-ticket-main">
                                <p className="eb-price-tags">
                                    <span className="is-hot">{t("main.offerBadge")}</span>
                                </p>
                                <h3 className="eb-ticket-title">{t("main.title")}</h3>
                                <ul className="eb-checks is-large">
                                    {(["exam", "resources", "feedback"] as const).map((key) => (
                                        <li key={key}>
                                            <Check size={15} strokeWidth={3.2} aria-hidden />
                                            {t(`main.bullets.${key}`)}
                                        </li>
                                    ))}
                                </ul>
                                <Image className="eb-ticket-art" src="/images/fide/mock-exams-fable/examen-termine.webp" alt="" width={720} height={569} sizes="240px" />
                            </div>
                            <div className="eb-ticket-stub">
                                <small>{copy.offer.unit}</small>
                                <p className="eb-ticket-price">
                                    <PenCircle stretch />
                                    20 CHF
                                </p>
                                <p className="eb-ticket-old">
                                    {t("main.oldPricePrefix")} <s>50 CHF</s>
                                </p>
                                <Buy
                                    wide
                                    labels={{
                                        cta: t("main.cta"),
                                        ctaUseCredit: t("main.ctaUseCredit"),
                                        ctaDisabled: t("main.ctaDisabled"),
                                        disabledHasCredit: t("disabled.hasCredit"),
                                        disabledNoTemplates: t("disabled.noTemplates"),
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <aside className="eb-standard" data-eb-reveal>
                    <p>
                        <b>{t("standard.title")}</b>
                        {t("standard.description")}
                    </p>
                    <strong>50 CHF</strong>
                    <span>
                        <Clock3 size={16} aria-hidden />
                        {t("standard.comingSoon")}
                    </span>
                </aside>

                <ul className="eb-reassure" data-eb-reveal>
                    <li>
                        <Lock size={18} aria-hidden />
                        {t("reassurance.payment")}
                    </li>
                    <li>
                        <MessageCircle size={18} aria-hidden />
                        {t("reassurance.support")}
                    </li>
                </ul>
            </div>
        </section>
    );
}

export function Faq() {
    const t = useTranslations("Fide.MockExamsPage.Faq");

    return (
        <section className="eb-section eb-faq" id="eb-questions">
            <div className="eb-wrap eb-faq-grid">
                <header className="eb-head" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <p className="eb-lead">{t("subtitle")}</p>
                    <Image src="/images/fide/mock-exams-fable/preparer-examen.webp" alt="" width={720} height={480} sizes="300px" />
                </header>
                <div className="eb-faq-list" data-eb-reveal>
                    {mockExamFaqItemKeys.map((key, i) => (
                        <details key={key} name="eb-faq" open={i === 0}>
                            <summary>
                                {t(`items.${key}.title` as never)}
                                <span>
                                    <Plus size={20} aria-hidden />
                                </span>
                            </summary>
                            <p>{t(`items.${key}.content` as never)}</p>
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
        <section className="eb-contact-section">
            <div className="eb-wrap">
                <div className="eb-contact" data-eb-reveal>
                    <Image src="/images/yoh-coussot-red-small.png" alt="" width={96} height={96} />
                    <div>
                        <h2 className="eb-h3">{t("title")}</h2>
                        <p>{t("description")}</p>
                    </div>
                    <BookFirstMeeting label={tButton("buttonPrimary")} className="eb-contact-cta" />
                </div>
            </div>
        </section>
    );
}

export function NextSteps() {
    const t = useTranslations("Fide.MockExamsPage.NextSteps");
    const cards = [
        { key: "pack", href: "/fide/pack-fide", tone: "red", art: "/images/fide/mock-exams-fable/entrainement.webp", size: [720, 480] },
        { key: "private", href: "/fide/private-courses", tone: "blue", art: "/images/fide/dashboard/cours-prives.webp", size: [800, 571] },
    ] as const;

    return (
        <section className="eb-section eb-next">
            <div className="eb-wrap">
                <header className="eb-head is-center" data-eb-reveal>
                    <h2 className="eb-h2">{t.rich("title", rich)}</h2>
                    <p className="eb-lead">{t("subtitle")}</p>
                </header>
                <div className="eb-next-grid">
                    {cards.map(({ key, href, tone, art, size }) => (
                        <Link key={key} href={href} className={`eb-next-card is-${tone}`} data-eb-reveal>
                            <div>
                                <h3 className="eb-h3">{t(`${key}.title`)}</h3>
                                <p>{t(`${key}.description`)}</p>
                                <span className="eb-next-go">
                                    {t(`${key}.cta`)}
                                    <i>
                                        <ArrowRight size={20} aria-hidden />
                                    </i>
                                </span>
                            </div>
                            <Image src={art} alt={t(`${key}.imageAlt`)} width={size[0]} height={size[1]} sizes="(min-width: 800px) 280px, 60vw" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

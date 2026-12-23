import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Check, Clock3, LockKeyhole, MessageCircle, Play, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BookFirstMeeting } from "../components/BookFirstMeeting";
import { VideoFide } from "../components/VideoFide";
import { MockExamCheckoutCTA } from "../mock-exams/components/checkout/MockExamCheckoutCTA";
import { MockExamEligibilityProvider } from "../mock-exams/components/checkout/MockExamEligibilityProvider";
import { mockExamFaqItemKeys } from "../mock-exams/faqItemKeys";
import { BenefitIcon, Interview } from "./Artwork";
import { ExamPreview } from "./ExamPreview";
import { Reviews } from "./Reviews";
import "./preview.css";

export const metadata: Metadata = {
    title: "FIDE | Examen blanc · Mock exam | Codex",
    robots: { index: false, follow: false },
};

const phases = [
    ["speaking", "mock-exam-img1.png"],
    ["listening", "comprendre-mock-exam.png"],
    ["readWrite", "lire-ecrire-mock-exam.png"],
] as const;

export default async function MockExamPreview({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const fr = locale === "fr";
    const t = await getTranslations({ locale, namespace: "Fide.MockExamsPage" });
    const contact = await getTranslations({ locale, namespace: "Fide" });
    const videoLabel = fr ? "Voir la démo" : "Watch the demo";

    const checkout = (
        <MockExamCheckoutCTA
            labels={{
                cta: t("Hero.cta"),
                ctaUseCredit: t("Hero.ctaUseCredit"),
                ctaDisabled: t("Hero.ctaDisabled"),
                disabledHasCredit: t("Hero.disabled.hasCredit"),
                disabledNoTemplates: t("Hero.disabled.noTemplates"),
            }}
            callbackUrl={fr ? "/fr/fide/mock-exams-codex" : "/fide/mock-exams-codex"}
            ctaClassName="mx-buy"
            useCreditClassName="mx-buy"
            disabledClassName="mx-buy"
            disabledMessageClassName="mx-message"
        />
    );
    const price = (
        <div className="mx-price">
            <b>20 CHF</b>
            <s>50 CHF</s>
            <span>{t("Hero.discountBadge")}</span>
            <small>{t("Hero.discoveryBadge")}</small>
        </div>
    );

    return (
        <MockExamEligibilityProvider>
            <div className="mx-codex">
                <section className="mx-hero">
                    <div className="mx-intro">
                        <div className="mx-meta">
                            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                                <rect width="24" height="24" fill="#ed202b" rx="4" />
                                <path d="M12 4.5v15M4.5 12h15" stroke="#fff" strokeWidth="4.5" />
                            </svg>
                            {fr ? "Parcours" : "Tracks"} A1–A2 {fr ? "et" : "and"} A2–B1
                            <Clock3 size={18} />
                            {fr ? "Environ 1 h" : "About 1 hour"}
                        </div>
                        <h1>
                            {fr ? (
                                <>
                                    Examen blanc
                                    <br />
                                    <mark>FIDE</mark> en ligne
                                </>
                            ) : (
                                <>
                                    Online <mark>FIDE</mark>
                                    <br />
                                    mock exam
                                </>
                            )}
                        </h1>
                        <p>
                            {fr
                                ? "Passez les quatre épreuves comme le jour du test. Recevez aussitôt votre score et une correction détaillée."
                                : "Practise under FIDE test conditions. Get your score and detailed feedback as soon as you finish."}
                        </p>
                    </div>
                    <Interview />
                    <div className="mx-order">
                        {price}
                        <div className="mx-actions">
                            {checkout}
                            <a href="#hero-video">
                                <span>
                                    <Play size={15} fill="currentColor" />
                                </span>
                                {videoLabel}
                            </a>
                        </div>
                    </div>
                </section>

                <div className="mx-benefits">
                    {(["format", "score", "level", "expert"] as const).map((key) => (
                        <div key={key}>
                            <BenefitIcon name={key} />
                            <div>
                                <h3>{t(`Hero.cards.${key}.title`)}</h3>
                                <p>{t(`Hero.cards.${key}.text`)}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <section id="mock-exams-tests">
                    <h2>
                        {fr ? (
                            <>
                                Les <mark>épreuves</mark> du test FIDE
                            </>
                        ) : (
                            <>
                                The FIDE test <mark>sections</mark>
                            </>
                        )}
                    </h2>
                    <p>
                        {fr
                            ? "Découvrez les quatre compétences évaluées, dans l’ordre du test."
                            : "Explore the four skills in the order you’ll encounter them on the test."}
                    </p>
                    <ExamPreview
                        fr={fr}
                        testLabel={t("Tests.cards.inFideTest")}
                        appLabel={t("Tests.cards.inApp")}
                        phases={phases.map(([key, file]) => ({
                            title: t(`Tests.cards.${key}.title`),
                            test: t(`Tests.cards.${key}.testText`),
                            app: t(`Tests.cards.${key}.appText`),
                            alt: t(`Tests.cards.${key}.imageAlt`),
                            src: `/images/${file}`,
                        }))}
                    />
                </section>

                <section id="mock-exams-video" className="mx-pair">
                    <div>
                        <h2>
                            {fr ? (
                                <>
                                    Comment ça <mark>marche</mark> ?
                                </>
                            ) : (
                                <>
                                    How it <mark>works</mark>
                                </>
                            )}
                        </h2>
                        {(["step1", "step2", "step3"] as const).map((key, index) => (
                            <div className="mx-step" key={key}>
                                <span>{index + 1}</span>
                                <div>
                                    <h3>{t(`Online.steps.${key}.title`)}</h3>
                                    <p>{t(`Online.steps.${key}.text`)}</p>
                                </div>
                            </div>
                        ))}
                        <a className="mx-offer-link" href="#mock-exams-offer">
                            {fr ? "Voir l’offre à 20 CHF" : "See the CHF 20 offer"}
                            <ArrowRight size={18} />
                        </a>
                    </div>
                    <VideoFide
                        className="mx-film"
                        videoKey="mock-exams/videos-presentation/presentation-page-mock-exam.mp4"
                        poster="/images/thumbnail-mock-exam.webp"
                        isAnimated={false}
                        playLabel={videoLabel}
                    />
                </section>

                <section id="mock-exams-reviews" className="mx-pair">
                    <div>
                        <h2>
                            {fr ? (
                                <>
                                    La parole à <br />
                                    <mark>nos élèves</mark>
                                </>
                            ) : (
                                <>
                                    Hear from <br />
                                    <mark>our students</mark>
                                </>
                            )}
                        </h2>
                        <p>{t("Reviews.subtitle")}</p>
                    </div>
                    <Reviews fr={fr} />
                </section>

                <section id="mock-exams-offer">
                    <div className="mx-ticket">
                        <div>
                            <h2>
                                {t("Offer.titlePrefix")} {t("Offer.titleHighlight")}
                            </h2>
                            <p>{t("Offer.subtitle")}</p>
                            {(["exam", "resources", "feedback"] as const).map((key) => (
                                <div className="mx-included" key={key}>
                                    <Check size={19} />
                                    {t(`Offer.main.bullets.${key}`)}
                                </div>
                            ))}
                        </div>
                        <div>
                            {price}
                            {checkout}
                            <small>
                                <LockKeyhole size={15} />
                                {t("Offer.reassurance.payment")}
                            </small>
                        </div>
                    </div>
                    <div className="mx-fine">
                        <span>
                            <Clock3 size={17} />
                            {t("Offer.standard.title")} · 50 CHF · {t("Offer.standard.comingSoon")}
                        </span>
                        <span>
                            <MessageCircle size={17} />
                            {t("Offer.reassurance.support")}
                        </span>
                    </div>
                </section>

                <section id="mock-exams-faq" className="mx-pair">
                    <h2>
                        {fr ? (
                            <>
                                Vos <mark>questions</mark>,<br /> nos réponses
                            </>
                        ) : (
                            <>
                                Your <mark>questions</mark>,<br /> answered
                            </>
                        )}
                    </h2>
                    <div>
                        {mockExamFaqItemKeys.map((key) => (
                            <details key={key}>
                                <summary>
                                    {t(`Faq.items.${key}.title`)}
                                    <Plus size={21} />
                                </summary>
                                <p>{t(`Faq.items.${key}.content`)}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className="mx-call">
                    <Image src="/images/yoh-coussot.png" alt="Yohann" width={94} height={94} />
                    <div>
                        <h2>{fr ? "Parlez avec Yohann" : "Talk to Yohann"}</h2>
                        <p>{contact("ContactForFide.description")}</p>
                    </div>
                    <BookFirstMeeting label={contact("HeroFide.buttonPrimary")} buttonClassName="mx-book" variant="secondary" />
                </section>

                <section id="mock-exams-next-steps">
                    <h2>
                        {fr ? (
                            <>
                                Pour aller <mark>plus loin</mark>
                            </>
                        ) : (
                            <>
                                Take the <mark>next step</mark>
                            </>
                        )}
                    </h2>
                    <div className="mx-next">
                        {(["pack", "private"] as const).map((key) => (
                            <Link key={key} href={key === "pack" ? "/fide/pack-fide" : "/fide/private-courses"}>
                                <Image
                                    src={`/images/fide/dashboard/${key === "pack" ? "reviser" : "cours-prives"}.webp`}
                                    alt=""
                                    width={174}
                                    height={166}
                                />
                                <div>
                                    <h3>{t(`NextSteps.${key}.title`)}</h3>
                                    <p>{t(`NextSteps.${key}.description`)}</p>
                                    <b>
                                        {t(`NextSteps.${key}.cta`)}
                                        <ArrowRight size={18} />
                                    </b>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </MockExamEligibilityProvider>
    );
}

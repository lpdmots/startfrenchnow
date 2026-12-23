import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Check, Headphones, MessagesSquare, PenLine, Plus, Video, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import { sortFideReviews } from "@/app/lib/fideReviews.mjs";
import { sharedFideReviews } from "../components/ReviewsFide";
import { BookFirstMeeting } from "../components/BookFirstMeeting";
import { ContactFideForm } from "../components/ContactFideForm";
import { LessonClip, ReviewGallery, Scenario } from "./Practice";
import Offers from "./Offers";
import s from "./courses.module.css";

type Props = { params: Promise<{ locale: string }> };
const calendly = "https://calendly.com/yohann-startfrenchnow/15min";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const locale = normalizeLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: "Metadata.FidePrivateCourses" });
    return {
        title: t("title"),
        description: t("description"),
        robots: { index: false, follow: false },
        alternates: { canonical: locale === "fr" ? "/fr/fide/private-courses" : "/fide/private-courses" },
    };
}

export default async function PrivateCoursesPreview({ params }: Props) {
    const locale = normalizeLocale((await params).locale);
    const fr = locale === "fr";
    const t = await getTranslations({ locale, namespace: "Fide" });
    const comparison = [
        "FIDE_Expertise",
        "Personalized_Preparation",
        "Flexible_Scheduling",
        "Latest_Scenarios",
        "Self_Study_Platform",
        "Continuous_Support",
    ];
    const faq = ["audience", "online", "hours", "quickBooking", "pack", "afterLesson", "getStarted"];
    const benefits = fr
        ? [
              ["Plan personnalisé", "Un programme adapté à votre niveau et à vos objectifs."],
              ["Scénarios FIDE", "Des jeux de rôle inspirés des situations du test."],
              ["Corrections en direct", "Des conseils précis au fil de la conversation."],
              ["Horaires flexibles", "Réservez en ligne selon vos disponibilités."],
          ]
        : [
              ["Personal plan", "Lessons tailored to your goals and level."],
              ["FIDE scenarios", "Role plays based on situations from the test."],
              ["Live feedback", "Specific tips and corrections as you speak."],
              ["Flexible hours", "Book lessons online around your schedule."],
          ];
    const steps = [
        {
            key: "oralProduction",
            Icon: MessagesSquare,
            text: fr
                ? "Décrivez une image et jouez une scène avec moi. En A2, je vous pose des questions simples. En B1, je vous demande aussi d’expliquer votre avis."
                : "Describe a picture and act out a scene with me. At A2 I ask simple questions. At B1 I also ask you to explain your opinion.",
        },
        {
            key: "listeningReading",
            Icon: Headphones,
            text: fr
                ? "Écoutez un dialogue ou lisez un message. On repère ensemble les informations importantes et les mots à retenir."
                : "Listen to a conversation or read a message. Together we pick out the key information and useful words.",
        },
        {
            key: "homeworkExercises",
            Icon: PenLine,
            text: fr
                ? "Après le cours, je vous donne des exercices ciblés de vocabulaire, de grammaire ou d’écriture pour retravailler vos difficultés."
                : "After class, I give you focused vocabulary, grammar or writing exercises to practise what you found difficult.",
        },
    ];
    return (
        <div className={s.page}>
            <div className={s.wrap}>
                <section id="HeroPrivateCourses" className={s.hero}>
                    <Image
                        className={s.scene}
                        src="/images/fide/private-courses-codex/leman.webp"
                        priority
                        unoptimized
                        width={1536}
                        height={1024}
                        alt=""
                    />
                    <div className={s.intro}>
                        <div className={s.meta}>
                            <Video size={20} strokeWidth={2.2} />
                            {fr ? "En visioconférence" : "Online lessons"}
                            <i />
                            {fr ? "A1 à B1" : "A1 to B1"}
                        </div>
                        <h1>
                            {fr ? (
                                <>
                                    Cours privés
                                    <br />
                                    pour le test <em>FIDE</em>
                                </>
                            ) : (
                                <>
                                    Private lessons
                                    <br />
                                    for the <em>FIDE test</em>
                                </>
                            )}
                        </h1>
                        <p>
                            {fr
                                ? "Préparez votre oral avec Yohann. Entraînez-vous sur des situations du quotidien en Suisse et gagnez en confiance avant l’examen."
                                : "Practise speaking French with Yohann. Work through everyday situations in Switzerland and build your confidence before the exam."}
                        </p>
                        <div className={s.actions}>
                            <a className={s.primary} href="#plans">
                                {t("PrivateCoursesHero.ctaPrimary")}
                                <ArrowDown size={19} />
                            </a>
                            <BookFirstMeeting label={t("PrivateCoursesHero.ctaSecondary")} className={s.appointment} variant="secondary" />
                        </div>
                        <a className={s.results} href="#avis">
                            <BadgeCheck fill="#08745b" color="white" size={23} />
                            <span>
                                <b>300+</b> {fr ? "élèves accompagnés" : "students coached"}
                            </span>
                            <i />
                            <span>
                                <b>98 %</b> {fr ? "de réussite" : "pass rate"}
                            </span>
                        </a>
                    </div>
                    <LessonClip fr={fr} src={t("HowClassLook.videoKey")} poster={t("HowClassLook.posterImage")} />
                </section>
                <ul className={s.benefits}>
                    {benefits.map(([label, desc]) => (
                        <li key={label}>
                            <i aria-hidden />
                            <div>
                                <h3>{label}</h3>
                                <p>{desc}</p>
                            </div>
                        </li>
                    ))}
                </ul>

                <section className={s.lesson}>
                    <div className={s.lessonText}>
                        <h2>
                            {fr ? (
                                <>
                                    À quoi ressemble <em>un cours</em> ?
                                </>
                            ) : (
                                <>
                                    What happens <em>in class</em>?
                                </>
                            )}
                        </h2>
                        {steps.map(({ key, Icon, text }) => (
                            <div key={key} className={s.step}>
                                <span>
                                    <Icon size={22} />
                                </span>
                                <div>
                                    <h3>{t(`HowClassLook.steps.${key}.title`)}</h3>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Scenario fr={fr} />
                </section>
                <section className={s.teacher}>
                    <div className={s.bio}>
                        <div className={s.profile}>
                            <Image src="/images/yoh-coussot.png" alt="" width={105} height={105} />
                            <div>
                                <p>{fr ? "Votre professeur" : "Your teacher"}</p>
                                <h2>Yohann Coussot</h2>
                            </div>
                        </div>
                        <p>
                            {fr
                                ? "J’enseigne le français depuis 16 ans. Depuis plus de 8 ans, j’accompagne les candidats au test FIDE."
                                : "I’ve been teaching French for 16 years and helping students prepare for the FIDE test for over 8 years."}
                        </p>
                        <a className={s.under} href="https://www.udemy.com/user/yohann-coussot/" target="_blank" rel="noreferrer">
                            {fr ? "Plus de 60 000 élèves sur Udemy" : "Over 60,000 students on Udemy"}
                            <ArrowUpRight size={17} />
                        </a>
                        <a href="#plans" className={s.primary}>
                            {t("Formateur.cta")}
                            <ArrowRight size={18} />
                        </a>
                    </div>
                    <div className={s.compare}>
                        <h2>
                            {fr ? (
                                <>
                                    Pourquoi choisir les <em>cours privés</em> ?
                                </>
                            ) : (
                                <>
                                    Why choose <em>private lessons</em>?
                                </>
                            )}
                        </h2>
                        <table>
                            <thead>
                                <tr>
                                    <th scope="col">{fr ? "Préparation FIDE" : "FIDE preparation"}</th>
                                    <th scope="col">{fr ? "Autres écoles" : "Other schools"}</th>
                                    <th scope="col">{fr ? "Avec Yohann" : "With Yohann"}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparison.map((key, i) => (
                                    <tr key={key}>
                                        <th scope="row">{t(`Formateur.ComparativeTabel.smallTitles.${key}`)}</th>
                                        <td>{i < 2 ? <Check aria-label={fr ? "Oui" : "Yes"} /> : <X aria-label={fr ? "Non" : "No"} />}</td>
                                        <td>
                                            <Check aria-label={fr ? "Oui" : "Yes"} />
                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <th scope="row">{t("Formateur.ComparativeTabel.titles.Price_Hour")}</th>
                                    <td>90–120 CHF</td>
                                    <td>{fr ? "Dès" : "From"} 65 CHF</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
                <div className={s.band}>
                    <div>
                        <h3>{fr ? "Combien d’heures prévoir ?" : "How many hours do you need?"}</h3>
                        <p>
                            {fr
                                ? "En 15 minutes, on fait le point sur votre niveau, votre objectif et votre date d’examen."
                                : "Let’s spend 15 minutes discussing your current level, your goal and your exam date."}
                        </p>
                    </div>
                    <a className={s.primary} href={calendly} target="_blank" rel="noreferrer">
                        {t("PrivateCoursesHero.ctaSecondary")}
                        <ArrowUpRight size={18} />
                    </a>
                </div>

                <section id="plans" className={s.plans}>
                    <h2>
                        {fr ? (
                            <>
                                Choisissez votre <em>formule</em>
                            </>
                        ) : (
                            <>
                                Choose your <em>plan</em>
                            </>
                        )}
                    </h2>
                    <p>
                        {fr
                            ? "Ajustez le nombre d’heures pour voir le tarif et les ressources incluses."
                            : "Adjust the number of hours to see the price and the resources included."}
                    </p>
                    <Offers fr={fr} />
                    <div className={s.hint}>
                        {fr ? "Une demande particulière ?" : "Need something more specific?"}{" "}
                        <a className={s.under} href="#ContactForFIDECourses">
                            {fr ? "Écrivez-moi" : "Get in touch"}
                            <ArrowDown size={16} />
                        </a>
                    </div>
                </section>

                <section className={s.reviews} id="avis">
                    <h2>
                        {fr ? (
                            <>
                                La parole aux <em>élèves</em>
                            </>
                        ) : (
                            <>
                                From our <em>students</em>
                            </>
                        )}
                    </h2>
                    <ReviewGallery fr={fr} reviews={sortFideReviews(sharedFideReviews)} />
                </section>

                <section id="ContactForFIDECourses" className={s.contact}>
                    <div>
                        <h2>
                            {fr ? (
                                <>
                                    Préparons votre <em>test FIDE</em> ensemble.
                                </>
                            ) : (
                                <>
                                    Let’s plan for your <em>FIDE test.</em>
                                </>
                            )}
                        </h2>
                        <p>
                            {fr
                                ? "Parlons de vos objectifs en visio ou par e-mail. Je vous propose gratuitement un plan de travail adapté à votre niveau."
                                : "Let’s discuss your goals by video call or email. I’ll put together a free study plan that fits your level."}
                        </p>
                        <a className={s.primary} href={calendly} target="_blank" rel="noreferrer">
                            {fr ? "Réserver mes 15 min gratuites" : "Book my free 15 min call"}
                            <ArrowUpRight size={18} />
                        </a>
                    </div>
                    <ContactFideForm messages={t.raw("ContactForFideCourses.ContactFideForm")} />
                </section>
                <section className={s.faq} id="FidePrivateCoursesFAQ">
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
                    <div>
                        {faq.map((key) => {
                            const path = `PrivateCoursesFaq.items.${key}`;
                            return (
                                <details key={key}>
                                    <summary>
                                        {t(`${path}.title`)}
                                        <Plus size={21} />
                                    </summary>
                                    <p>{t(`${path}.content`)}</p>
                                    {key === "pack" && (
                                        <Link className={s.under} href="/fide/pack-fide">
                                            {t(`${path}.cta`)} <ArrowRight size={16} />
                                        </Link>
                                    )}
                                    {(key === "hours" || key === "getStarted") && (
                                        <a href={calendly} className={s.under} target="_blank" rel="noreferrer">
                                            {t(`${path}.${key === "hours" ? "cta" : "ctaPrimary"}`)}
                                            <ArrowUpRight size={16} />
                                        </a>
                                    )}
                                    {key === "getStarted" && (
                                        <a href="#ContactForFIDECourses" className={s.under}>
                                            {t(`${path}.ctaSecondary`)}
                                        </a>
                                    )}
                                </details>
                            );
                        })}
                    </div>
                </section>
                <section className={s.next}>
                    <h2>
                        {t("PrivateCoursesNextSteps.titlePrefix")} <em>{t("PrivateCoursesNextSteps.titleHighlight")}</em>
                    </h2>
                    <div>
                        {[
                            ["pack", "pack-fide", "reviser"],
                            ["mockExams", "mock-exams", "examen-blanc"],
                        ].map(([key, path, img]) => (
                            <Link href={`/fide/${path}`} key={key}>
                                <Image width={142} height={135} alt="" src={`/images/fide/dashboard/${img}.webp`} />
                                <div>
                                    <h3>{t(`PrivateCoursesNextSteps.${key}.title`)}</h3>
                                    <p>{key === "pack" ? t("PrivateCoursesPricing.mix.description") : t(`PrivateCoursesNextSteps.${key}.description`)}</p>
                                    <span className={s.under}>
                                        {t(`PrivateCoursesNextSteps.${key}.cta`)}
                                        <ArrowRight size={17} />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

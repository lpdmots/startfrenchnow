import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, MessagesSquare, Target } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import { homeFaqItemKeys } from "@/app/components/sfn/home/homeFaqItemKeys";
import { BookFirstMeeting } from "../fide/components/BookFirstMeeting";
import { ContactFideForm } from "../fide/components/ContactFideForm";
import { Compare, Lesson, Video } from "./Activities";
import { Community, Resources, Reviews } from "./Stories";
import "./home.css";

type Props = { params: Promise<{ locale: string }> };
type Language = { fr: boolean };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const fr = (await params).locale === "fr";
    return {
        title: fr ? "Préparez votre test FIDE en Suisse | Start French Now" : "Prepare for your FIDE test in Switzerland | Start French Now",
        alternates: { canonical: fr ? "/fr" : "/" },
        robots: { index: false, follow: false },
    };
}

function Hero({ fr }: Language) {
    return (
        <section className="hc-hero">
            <div>
                <div className="hc-country">
                    <i aria-hidden />
                    {fr ? "Français en Suisse" : "French in Switzerland"} <span /> A1 · A2 · B1
                </div>
                <h1>
                    {fr ? "Réussissez votre" : "Get ready for"}
                    <br />
                    <em>
                        {fr ? "test FIDE" : "your FIDE test"}
                        <svg aria-hidden viewBox="0 0 57 56" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
                            <path d="M5 25Q9 11 8 6M21 33Q31 20 41 13M29 49L52 44" />
                        </svg>
                    </em>
                </h1>
                <p>
                    {fr
                        ? "Apprenez le français du quotidien en Suisse et entraînez-vous aux épreuves du test FIDE avec Yohann, votre professeur en ligne."
                        : "Learn everyday French for life in Switzerland and practise each part of the FIDE test with Yohann, your online teacher."}
                </p>
                <div className="hc-actions">
                    <a className="hc-btn" href="#plans">
                        {fr ? "Voir les packs" : "Explore packs"} <ArrowDown size={20} />
                    </a>
                    <Video fr={fr} />
                </div>
                <a className="hc-proof" href="#HomeReviews">
                    <span aria-hidden>
                        {["Rita-avatar.jpg", "hrvoje.png", "fide/reviews/paula.webp", "mohammed-p.jpeg"].map((file) => (
                            <Image key={file} src={"/images/" + file} alt="" width={42} height={42} />
                        ))}
                    </span>
                    <span>
                        <b>300+</b> {fr ? "élèves accompagnés" : "students coached"}
                    </span>
                    <i />
                    <span>
                        <b>98 %</b> {fr ? "de réussite" : "pass rate"}
                    </span>
                </a>
            </div>
            <Image
                priority
                className="hc-scene"
                src="/images/fide/accueil-codex/bonjour.webp"
                alt={fr ? "Deux adultes discutent en français au bord du Léman" : "Two adults speaking French by Lake Geneva"}
                width={1536}
                height={1024}
                sizes="(max-width: 760px) 96vw, (max-width: 1300px) 50vw, 650px"
            />
        </section>
    );
}

function Packs({ fr }: Language) {
    const packs = [
        {
            name: fr ? "Pack Classique" : "Classic Pack",
            price: 99,
            Icon: BookOpen,
            image: "reviser",
            goal: fr ? "Apprendre le français" : "Learn French",
            text: fr
                ? "Apprenez à parler du logement, du travail et de la santé, trois thèmes du FIDE."
                : "Learn to talk about housing, work and health, three everyday FIDE topics.",
            list: fr
                ? ["Leçons vidéo et résumés", "Vocabulaire, grammaire et exercices", "Un exemple par épreuve et par niveau"]
                : ["Video lessons and summaries", "Vocabulary, grammar and exercises", "One example per task and level"],
            action: fr ? "Découvrir le Classique" : "Explore Classic",
            section: "programme",
        },
        {
            name: fr ? "Pack Premium" : "Premium Pack",
            price: 199,
            Icon: Target,
            image: "examen-blanc",
            goal: fr ? "Maîtriser l’examen" : "Master the exam",
            text: fr
                ? "Étudiez les scénarios en détail et créez vos examens blancs complets, oraux ou écrits."
                : "Study scenarios in depth and build full, oral or written mock exams.",
            list: fr
                ? ["Tout le contenu du Classique", "Scénarios oraux expliqués en vidéo", "Compilateur d’examens blancs et corrections"]
                : ["Everything in Classic", "Speaking scenarios explained on video", "Mock exam builder and feedback"],
            action: fr ? "Découvrir le Premium" : "Explore Premium",
            section: "compilateur",
        },
    ];
    return (
        <section id="plans">
            <div id="fide-hub" className="hc-heading">
                <h2>{fr ? "Choisissez votre pack" : "Choose your pack"}</h2>
                <Compare fr={fr} />
            </div>
            <div className="hc-pair">
                {packs.map(({ name, price, Icon, image, goal, text, list, action, section }) => (
                    <article className="hc-pack" key={name}>
                        <div className="hc-pack-top">
                            <div className="hc-label">
                                <Icon size={20} strokeWidth={2.25} />
                                {goal}
                            </div>
                            <h3>{name}</h3>
                            <div className="hc-price">
                                {price} <span>CHF</span>
                            </div>
                            <Image src={"/images/fide/dashboard/" + image + ".webp"} alt="" width={300} height={240} />
                        </div>
                        <p>{text}</p>
                        <ul>
                            {list.map((point) => (
                                <li key={point}>
                                    <Check size={18} strokeWidth={3} />
                                    {point}
                                </li>
                            ))}
                        </ul>
                        <Link prefetch={false} href={"/fide/pack-fide-codex#" + section} className="hc-btn">
                            {action}
                            <ArrowRight size={19} />
                        </Link>
                    </article>
                ))}
            </div>
            <div className="hc-pair hc-more">
                <Link href="/fide/mock-exams">
                    <Image src="/images/fide/dashboard/ecouter.webp" alt="" width={120} height={120} />
                    <div>
                        <h3>{fr ? "Examens blancs" : "Mock exams"}</h3>
                        <p>{fr ? "Testez votre niveau avant le jour J." : "Check your level before test day."}</p>
                    </div>
                    <span>
                        <ArrowRight />
                    </span>
                </Link>
                <Link href="/fide/private-courses">
                    <Image src="/images/fide/dashboard/cours-prives.webp" alt="" width={150} height={115} />
                    <div>
                        <h3>{fr ? "Cours privés" : "Private lessons"}</h3>
                        <p>{fr ? "Travaillez en tête-à-tête avec Yohann." : "Work one-on-one with Yohann."}</p>
                    </div>
                    <span>
                        <ArrowRight />
                    </span>
                </Link>
            </div>
            <div className="hc-advice">
                <MessagesSquare size={23} />
                {fr ? "Vous hésitez ?" : "Need help choosing?"}{" "}
                <a className="hc-link" href="#ContactForFIDECourses">
                    {fr ? "Réservez un entretien gratuit" : "Book a free consultation"}
                    <ArrowRight size={17} />
                </a>
            </div>
        </section>
    );
}

function Method({ fr }: Language) {
    return (
        <section className="hc-section hc-method">
            <div className="hc-pair hc-intro">
                <div>
                    <h2>
                        {fr ? (
                            <>
                                À quoi sert le <em>test FIDE</em> ?
                            </>
                        ) : (
                            <>
                                Why take the <em>FIDE test</em>?
                            </>
                        )}
                    </h2>
                    <p>
                        {fr
                            ? "Le test évalue votre français dans des situations de la vie en Suisse. Votre résultat peut servir pour une demande de permis B ou C ou pour la naturalisation."
                            : "The test assesses your French in everyday situations in Switzerland. Your results can support an application for a B or C permit or Swiss citizenship."}
                    </p>
                    <div className="hc-actions">
                        <Link href="/fide" className="hc-link">
                            {fr ? "Comprendre le test" : "About the test"}
                            <ArrowRight size={17} />
                        </Link>
                        <a className="hc-link" href="https://fide-service.ch/fr/home" target="_blank" rel="noreferrer">
                            {fr ? "Site officiel" : "Official website"}
                            <ArrowUpRight size={17} />
                        </a>
                    </div>
                </div>
                <div>
                    <h2>
                        {fr ? (
                            <>
                                Comment <em>se préparer</em> ?
                            </>
                        ) : (
                            <>
                                How can I <em>prepare</em>?
                            </>
                        )}
                    </h2>
                    <p>
                        {fr
                            ? "On définit ensemble le niveau que vous visez, A1, A2 ou B1. Pour chaque thème, vous apprenez les expressions utiles, puis vous les utilisez dans un scénario réaliste."
                            : "We start by setting your goal together, A1, A2 or B1. For each topic you learn useful phrases, then try them out in a realistic scenario."}
                    </p>
                    <a className="hc-link" href="#ContactForFIDECourses">
                        {fr ? "Créer mon plan avec Yohann" : "Plan my preparation with Yohann"}
                        <ArrowRight size={17} />
                    </a>
                </div>
            </div>
            <Lesson fr={fr} />
        </section>
    );
}

async function Contact({ fr }: Language) {
    const t = await getTranslations("Fide.ContactForFideCourses");
    return (
        <section id="ContactForFIDECourses" className="hc-section hc-contact">
            <div>
                <h2>
                    {fr ? (
                        <>
                            Parlons de <em>votre projet</em>
                        </>
                    ) : (
                        <>
                            Let’s talk about <em>your goals</em>
                        </>
                    )}
                </h2>
                <p>
                    {fr
                        ? "Lors d’un entretien gratuit, on fait le point sur votre niveau, votre date d’examen et le temps que vous avez pour réviser. On construit votre plan ensemble."
                        : "In a free meeting we’ll discuss your level, exam date and study time, then build your learning plan together."}
                </p>
                <BookFirstMeeting label={fr ? "Réserver mon entretien" : "Book a free meeting"} variant="secondary" />
            </div>
            <ContactFideForm messages={t.raw("ContactFideForm")} />
        </section>
    );
}

async function Questions({ fr }: Language) {
    const t = await getTranslations("HomeFaq");
    const links = {
        linkPack: (text: React.ReactNode) => <a href="#plans">{text}</a>,
        linkContact: (text: React.ReactNode) => <a href="#ContactForFIDECourses">{text}</a>,
        linkMock: (text: React.ReactNode) => <Link href="/fide/mock-exams">{text}</Link>,
        linkPrivate: (text: React.ReactNode) => <Link href="/fide/private-courses">{text}</Link>,
        linkScenarios: (text: React.ReactNode) => <Link href="/fide/exams">{text}</Link>,
    };
    return (
        <section className="hc-section hc-faq" id="home-faq">
            <h2>
                {fr ? (
                    <>
                        Vos <em>questions</em>,<br /> nos réponses
                    </>
                ) : (
                    <>
                        Your <em>questions</em>,<br /> answered
                    </>
                )}
            </h2>
            <div>
                {homeFaqItemKeys.map((key) => (
                    <details key={key}>
                        <summary>
                            {t(`items.${key}.title`)}
                            <ChevronDown size={21} />
                        </summary>
                        <p>
                            {key === "choosePreparation" ? (
                                fr ? (
                                    <>
                                        Le <a href="#plans">Classique à 99 CHF</a> vous aide à progresser en français sur les thèmes du FIDE. Le{" "}
                                        <a href="#plans">Premium à 199 CHF</a> ajoute les scénarios détaillés en vidéo et le compilateur pour créer des examens
                                        blancs complets, oraux ou écrits.
                                    </>
                                ) : (
                                    <>
                                        Choose <a href="#plans">Classic at CHF 99</a> to learn French through FIDE topics.{" "}
                                        <a href="#plans">Premium at CHF 199</a> adds in-depth scenario videos and a builder for full, oral or written mock
                                        exams.
                                    </>
                                )
                            ) : (
                                t.rich(`items.${key}.content`, links)
                            )}
                        </p>
                    </details>
                ))}
            </div>
        </section>
    );
}

export default async function HomeCodex({ params }: Props) {
    const locale = normalizeLocale((await params).locale);
    setRequestLocale(locale);
    const fr = locale === "fr";
    return (
        <main className="hc-home">
            <div className="hc-width">
                <Hero fr={fr} />
                <Packs fr={fr} />
                <Method fr={fr} />
                <Community fr={fr} />
                <Reviews fr={fr} />
                <Contact fr={fr} />
                <Resources fr={fr} />
                <Questions fr={fr} />
            </div>
        </main>
    );
}

import type { Metadata } from "next";
import Image from "next/image";
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Check,
    ChevronDown,
    Infinity as InfinityIcon,
    ListVideo,
    LockKeyhole,
    Play,
    Plus,
    RefreshCw,
    Smartphone,
    Target,
} from "lucide-react";
import { normalizeLocale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getFidePackSommaire } from "@/app/serverActions/productActions";
import { BookFirstMeeting } from "../components/BookFirstMeeting";
import { ContactFideForm } from "../components/ContactFideForm";
import { Compiler, Lesson, PlanChoice, Presentation, SectionMenu } from "./Activities";
import "./pack.css";

type Props = { params: Promise<{ locale: string }> };
type Language = { fr: boolean };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const fr = (await params).locale === "fr";
    return {
        title: fr ? "Pack Exam FIDE · Classique et Premium" : "FIDE Exam Pack · Classic and Premium",
        robots: { index: false, follow: false },
        alternates: { canonical: (fr ? "/fr" : "") + "/fide/pack-fide" },
    };
}

function Hero({ fr }: Language) {
    return (
        <section className="pc-hero">
            <div>
                <div className="pc-kicker">
                    <span className="pc-swiss" aria-hidden />
                    {fr ? "Pack Exam FIDE" : "FIDE Exam Pack"} <i /> A1 <ArrowRight size={16} /> B1
                </div>
                <h1>
                    {fr ? "Préparez votre" : "Get ready for"}
                    <br />
                    <em>
                        {fr ? "test FIDE" : "the FIDE test"}
                        <svg aria-hidden viewBox="0 0 52 54" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
                            <path d="M5 26L12 4M19 34L39 14M26 48L49 42" />
                        </svg>
                    </em>
                </h1>
                <p>
                    {fr
                        ? "Apprenez le français du quotidien en Suisse et préparez chaque épreuve à votre rythme."
                        : "Learn French for everyday life in Switzerland and practise each part of the FIDE test at your own pace."}
                </p>
                <div className="pc-actions">
                    <a className="pc-btn" href="#pack-pricing">
                        <span>{fr ? "Comparer les packs" : "Compare packs"}</span>
                        <span>{fr ? "Les packs" : "Packs"}</span> <ArrowDown size={19} />
                    </a>
                    <a className="pc-btn pc-outline" href="#programme">
                        <ListVideo size={21} />
                        <span>{fr ? "Le programme" : "Course outline"}</span>
                        <span>{fr ? "Programme" : "Course"}</span>
                    </a>
                </div>
                <a className="pc-proof" href="#avis">
                    <span>
                        {["fide/reviews/paula.webp", "hrvoje.png", "Rita-avatar.jpg", "mohammed-p.jpeg"].map((src) => (
                            <Image key={src} src={"/images/" + src} alt="" width={40} height={40} />
                        ))}
                    </span>
                    <span>
                        <b>300+</b> {fr ? "élèves accompagnés" : "learners coached"}
                    </span>
                    <ArrowUpRight size={17} />
                </a>
            </div>
            <div className="pc-visual">
                <Image
                    priority
                    src="/images/fide/pack-fide-codex/etudiante.webp"
                    width={1491}
                    height={1055}
                    sizes="(max-width: 760px) 94vw, (max-width: 1300px) 47vw, 610px"
                    alt=""
                />
                <Presentation fr={fr} />
            </div>
        </section>
    );
}

function Offers({ fr }: Language) {
    const plans = [
        {
            title: fr ? "Classique" : "Classic",
            price: 99,
            icon: BookOpen,
            intro: fr ? "Apprendre le français sur les thèmes du FIDE" : "Learn French through FIDE topics",
            features: fr
                ? [
                      "Leçons vidéo et résumés, du niveau A1 au B1",
                      "Vocabulaire, grammaire et exercices corrigés",
                      "Un exemple par épreuve et par niveau",
                      "Suivi des progrès et messagerie avec le professeur",
                  ]
                : [
                      "Video lessons and summaries from A1 to B1",
                      "Vocabulary, grammar and exercises with corrections",
                      "One example per test section and level",
                      "Progress tracking and messages with your teacher",
                  ],
        },
        {
            title: "Premium",
            price: 199,
            icon: Target,
            intro: fr ? "Maîtriser les scénarios et s’entraîner à l’examen" : "Master scenarios and practise for the exam",
            features: fr
                ? [
                      "Tout le contenu du Pack Classique",
                      "Scénarios réalistes à jouer et à étudier en vidéo",
                      "Accès illimité au compilateur d’examens blancs",
                      "Corrections, niveau estimé et leçons à revoir",
                  ]
                : [
                      "Everything in the Classic Pack",
                      "Realistic role plays with video walkthroughs",
                      "Unlimited access to the mock exam generator",
                      "Corrections, level estimates and lessons to revisit",
                  ],
        },
    ];
    return (
        <section id="pack-pricing" aria-label={fr ? "Comparer les packs" : "Compare packs"}>
            <div className="pc-plans">
                {plans.map(({ title, price, intro, features, icon: Icon }, i) => (
                    <article key={title} className={i ? "pc-premium" : "pc-classic"}>
                        <div className="pc-planHead">
                            <div>
                                <span className="pc-icon">
                                    <Icon size={26} />
                                </span>
                                <h2>{fr ? "Pack " + title : title + " Pack"}</h2>
                                <strong>
                                    {price} <small>CHF</small>
                                </strong>
                            </div>
                            <p>{intro}</p>
                        </div>
                        <ul>
                            {features.map((feature, j) => (
                                <li key={feature}>
                                    <Check size={18} strokeWidth={2.7} />
                                    {i && !j ? <b>{feature}</b> : feature}
                                </li>
                            ))}
                        </ul>
                        <PlanChoice fr={fr} title={title} price={price} intro={intro} premium={!!i} />
                    </article>
                ))}
            </div>
            <div className="pc-benefits">
                <span>
                    <InfinityIcon />
                    {fr ? "Accès à vie" : "Lifetime access"}
                </span>
                <span>
                    <RefreshCw />
                    {fr ? "Mises à jour incluses" : "Updates included"}
                </span>
                <span>
                    <Smartphone />
                    {fr ? "Mobile et ordinateur" : "Mobile and desktop"}
                </span>
            </div>
        </section>
    );
}

async function Program({ fr }: Language) {
    const locale = fr ? "fr" : "en";
    const pack = await getFidePackSommaire(locale).catch(() => ({ packages: [] }));
    const modules = pack.packages
        .flatMap((p) => p.modules)
        .map((m) => ({ ...m, posts: m.posts.filter((p) => !p.hideFromPackListingWithoutAccess) }))
        .filter((m) => m.posts.length);
    const total = modules.reduce((n, m) => n + m.posts.length, 0);
    const rows = modules.map((m, i) => (
        <details key={m._key}>
            <summary>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {m.title}
                <small>
                    {m.posts.length} {fr ? (m.posts.length === 1 ? "leçon" : "leçons") : m.posts.length === 1 ? "lesson" : "lessons"}
                </small>
                <ChevronDown size={19} />
            </summary>
            {m.posts.map((post) => {
                const scenario = post.slug.current.includes("scenario");
                const preview = post.isPreview;
                return (
                    <Link key={post._id} href={preview ? "/fide/videos/" + post.slug.current : "#pack-pricing"} prefetch={false}>
                        {preview ? <Play size={15} fill="currentColor" /> : <LockKeyhole size={15} />} {post.title}
                        <small className={preview ? "pc-free" : ""}>
                            {preview ? (fr ? "Offert" : "Free") : scenario ? "Premium" : fr ? "Les deux packs" : "Both packs"}
                        </small>
                    </Link>
                );
            })}
        </details>
    ));
    return (
        <section className="pc-split pc-section" id="programme">
            <div>
                <h2>
                    {fr ? "Le programme" : "The course"}
                    <br />
                    <em>{fr ? "en vidéo" : "in video lessons"}</em>
                </h2>
                <p>
                    {fr
                        ? `Du logement au travail, retrouvez les situations que vous vivez en Suisse dans ${total || "50+"} leçons. Yohann vous explique les expressions utiles et les règles de grammaire.`
                        : `From housing to work, explore everyday situations in Switzerland in ${total || "50+"} lessons. Yohann explains the key phrases and the grammar behind them.`}
                </p>
                <Link href="/fide/videos" className="pc-link">
                    {fr ? "Voir les vidéos gratuites" : "Watch free videos"} <ArrowUpRight size={19} />
                </Link>
            </div>
            {rows.length ? (
                <div className="pc-ledger">
                    {rows.slice(0, 5)}
                    {rows.length > 5 && (
                        <details className="pc-more">
                            <summary>
                                <b>{fr ? `Voir les ${rows.length} modules` : `View all ${rows.length} modules`}</b>
                                <b>{fr ? "Réduire le programme" : "Show fewer modules"}</b>
                                <ChevronDown size={18} />
                            </summary>
                            {rows.slice(5)}
                        </details>
                    )}
                </div>
            ) : (
                <Image src="/images/fide/dashboard/reviser.webp" width={270} height={270} alt="" />
            )}
        </section>
    );
}

function Reviews({ fr }: Language) {
    const comments = [
        [
            "Hrvoje",
            "hrvoje.png",
            fr
                ? "Je partais d’un niveau A2 un peu rouillé en français et j’ai réussi à obtenir le B1 à l’écrit et à l’oral."
                : "I started with a rather rusty A2 level in French and managed to achieve a B1 in both the written and oral sections.",
        ],
        [
            "Paula",
            "fide/reviews/paula.webp",
            fr
                ? "Quelques séances avec Yohann m’ont suffi pour comprendre la logique de l’examen et prendre confiance avant le grand jour !"
                : "Just a few sessions with Yohann and his expertise were enough to understand the logic of the exam and boost my confidence before the big day!",
        ],
        [
            "Aneela",
            "aneela.png",
            fr
                ? "Ses leçons bien organisées, sa façon d’enseigner et ses encouragements réguliers ont rendu l’apprentissage à la fois agréable et efficace."
                : "His well-organized lessons, engaging teaching style and regular encouragement made the process both effective and enjoyable.",
        ],
    ];
    return (
        <section id="avis" className="pc-section">
            <h2>
                {fr ? "Les mots de nos " : "What our "}
                <em>{fr ? "élèves" : "students say"}</em>
            </h2>
            <div className="pc-reviews">
                {comments.map(([name, photo, comment]) => (
                    <figure key={name}>
                        <blockquote>{fr ? "« " + comment + " »" : "“" + comment + "”"}</blockquote>
                        <figcaption>
                            <Image src={"/images/" + photo} width={44} height={44} alt="" />
                            {name} <span>B1</span>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}

function Faq({ fr }: Language) {
    const items = fr
        ? [
              [
                  "Quel pack choisir ?",
                  "Si vous cherchez vos mots dans la vie quotidienne, commencez par le Classique. Si vous voulez aussi comprendre ce que l’examinateur attend et vous tester, le Premium reprend tout le Classique et ajoute la préparation aux épreuves.",
              ],
              [
                  "Puis-je commencer de zéro ?",
                  "Oui. Commencez par le cours débutant pour apprendre les bases, puis passez aux leçons A1. Les explications sont aussi disponibles en anglais.",
              ],
              [
                  "Les examens blancs sont-ils inclus dans le Classique ?",
                  "Le Classique propose un exemple pour chaque épreuve à chaque niveau. Les scénarios vidéo et le compilateur d’examens blancs sont réservés au Premium.",
              ],
              [
                  "Comment travailler l’oral ?",
                  "Écoutez les dialogues et répétez les phrases à voix haute. Avec le Premium, jouez un scénario avant de regarder la réponse en vidéo. Pour un retour en direct, vous pouvez ajouter des cours privés.",
              ],
              ["Puis-je essayer avant d’acheter ?", "Oui, les leçons marquées « Offert » dans le programme sont en accès libre."],
              [
                  "Puis-je ajouter des cours privés ?",
                  "Oui. Vous pouvez réserver des séances en visio avec Yohann en complément des deux packs. Elles sont facturées séparément.",
              ],
          ]
        : [
              [
                  "Which pack is right for me?",
                  "If you often find yourself searching for words, start with Classic. If you also want to understand what the examiner looks for and test yourself, Premium includes Classic plus exam practice.",
              ],
              [
                  "Can I start from scratch?",
                  "Yes. Start with the beginner course for the basics before moving on to the A1 lessons. Explanations are available in English too.",
              ],
              [
                  "Are mock exams included in Classic?",
                  "Classic includes one example per test section and level. Video scenarios and the mock exam generator are exclusive to Premium.",
              ],
              [
                  "How can I practise speaking?",
                  "Listen to the dialogues and repeat each phrase out loud. With Premium, try a role play before watching the video answer. For live feedback, you can add private lessons.",
              ],
              ["Can I try the course first?", "Yes. Look for lessons marked “Free” in the course outline."],
              ["Can I add private lessons?", "Yes. Video calls with Yohann can be booked separately with either pack."],
          ];
    return (
        <section className="pc-split pc-section" id="faq">
            <div>
                <h2>
                    {fr ? "Questions " : "Frequently asked "}
                    <em>{fr ? "fréquentes" : "questions"}</em>
                </h2>
                <a className="pc-link" href="#pack-pricing">
                    {fr ? "Revoir les packs" : "Compare packs"} <ArrowRight size={19} />
                </a>
            </div>
            <div className="pc-ledger">
                {items.map(([q, a]) => (
                    <details key={q}>
                        <summary>
                            {q}
                            <Plus size={21} />
                        </summary>
                        <p>{a}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}

export default async function PackPreview({ params }: Props) {
    const locale = normalizeLocale((await params).locale);
    const fr = locale === "fr";
    const t = await getTranslations({ locale, namespace: "Fide.ContactForFideCourses" });
    return (
        <main className="pc-page">
            <div className="pc-wrap">
                <Hero fr={fr} />
                <Offers fr={fr} />
                <SectionMenu fr={fr} />
                <Lesson fr={fr} />
                <Program fr={fr} />
                <Compiler fr={fr} />
                <Reviews fr={fr} />
                <section id="conseil" className="pc-consult">
                    <Image src="/images/yoh-coussot.png" width={94} height={94} alt="Yohann Coussot" />
                    <div>
                        <h2>{fr ? "Vous hésitez entre les deux packs ?" : "Not sure which pack to choose?"}</h2>
                        <p>
                            {fr
                                ? "En 15 minutes, Yohann vous aide à choisir une formule et à préparer votre plan d’apprentissage. L’entretien est gratuit."
                                : "Build a study plan in a free 15-minute call with Yohann."}
                        </p>
                    </div>
                    <BookFirstMeeting label={fr ? "Réserver un entretien" : "Book a free call"} variant="secondary" />
                    <details>
                        <summary>
                            {fr ? "Ou poser une question par e-mail" : "Or ask a question by email"} <ChevronDown size={18} />
                        </summary>
                        <ContactFideForm messages={t.raw("ContactFideForm")} />
                    </details>
                </section>
                <Faq fr={fr} />
                <div className="pc-next">
                    {[
                        [
                            "mock-exams",
                            "examen-blanc",
                            fr ? "Examens blancs" : "Mock exams",
                            fr ? "Passez un examen à l’unité." : "Take an individual mock exam.",
                        ],
                        [
                            "private-courses",
                            "cours-prives",
                            fr ? "Cours privés" : "Private lessons",
                            fr ? "Pratiquez en direct avec Yohann." : "Practise live with Yohann.",
                        ],
                    ].map(([path, img, title, sub]) => (
                        <Link key={path} href={"/fide/" + path}>
                            <Image src={"/images/fide/dashboard/" + img + ".webp"} alt="" width={175} height={125} />
                            <div>
                                <h3>{title}</h3>
                                {sub}
                            </div>
                            <ArrowRight />
                        </Link>
                    ))}
                </div>
            </div>
        </main>
    );
}

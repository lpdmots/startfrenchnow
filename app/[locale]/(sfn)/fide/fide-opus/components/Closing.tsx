import Image from "next/image";
import type { ReactNode } from "react";
import { Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { FideCopy } from "../copy";
import { ROUTES } from "../routes";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { ContactForm } from "./ContactForm";
import type { FideText } from "./ui";

type Props = { text: FideText; copy: FideCopy };

const GUIDES = [
    ["a2SpeakingDetail", "5-le-test-fide-l-oral-a2-en-detail", "qui-vs-que", "A2"],
    ["a2PictureTask1", "fide-a2-reussir-description-image-oral-tache-1", "imparfait-utilisations-et-construction", "A2"],
    ["a2RolePlay", "fide-exam-jeu-de-role-simulation-a2", "rendez-vous-scenario-type-fide-a2", "A2"],
    ["a2DiscussionTask3", "fide-a2-oral-reussir-discussion-tache-3", "le-conditionnel", "A2"],
    ["b1SpeakingDetail", "6-le-test-fide-l-oral-b1-en-detail", "imparfait-exercices", "B1"],
    ["fideTestB1Speaking", "fide-test-la-partie-b1-parler", "exprimer-l-opposition", "B1"],
];

export function Guides({ text: { t, rich }, copy }: Props) {
    return (
        <section className="fo-section">
            <div className="fo-wrap">
                <h2 className="fo-h2">{rich("FidePageDetailedGuides.title")}</h2>
                <ul className="fo-guides">
                    {GUIDES.map(([key, slug, image, level]) => (
                        <li key={key} data-level={level}>
                            <Link href={`/blog/post/${slug}`}>
                                <span className="fo-guide-art">
                                    <b>{level}</b>
                                    <Image src={`/images/fide/lessons/${image}.webp`} alt="" width={500} height={500} sizes="(max-width: 760px) 40vw, 260px" />
                                    <i><Play aria-hidden size={18} fill="currentColor" /></i>
                                </span>
                                <h3>{t(`FidePageDetailedGuides.guides.${key}.title`)}</h3>
                                <p>{t(`FidePageDetailedGuides.guides.${key}.description`)}</p>
                                <small>{copy.guides.free}</small>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export function Contact({ text: { t, rich }, copy }: Props) {
    const C = "ContactForFideCourses";
    return (
        <section id="ContactForFIDECourses" className="fo-section fo-contact" aria-labelledby="fo-contact-title">
            <div className="fo-wrap">
                <div>
                    <h2 id="fo-contact-title" className="fo-h2">{rich(`${C}.title`)}</h2>
                    <p className="fo-lead">{rich(`${C}.description1`)}</p>
                    <p>{copy.contact.or}</p>
                    <BookFirstMeeting label={t("HeroFide.buttonPrimary")} className="fo-meet" />
                    <Image src="/images/fide/fide-opus/message.webp" alt="" width={760} height={1132} sizes="(max-width: 900px) 60vw, 380px" />
                </div>
                <ContactForm copy={copy.contact} labels={{ email: t(`${C}.ContactFideForm.emailPlaceholder`), send: t(`${C}.ContactFideForm.button`), success: t(`${C}.ContactFideForm.successMessage`), error: t(`${C}.ContactFideForm.errorMessage`) }} />
            </div>
        </section>
    );
}

export function Faq({ text: { t, rich }, copy }: Props) {
    const f = (key: string) => t(`FideFAQ.${key}`);
    const p = (...keys: string[]) => keys.map((key) => <p key={key}>{rich(`FideFAQ.${key}`)}</p>);
    const list = (base: string, count: number) => <ul>{Array.from({ length: count }, (_, index) => <li key={index}>{rich(`FideFAQ.${base}.item${index + 1}`)}</li>)}</ul>;
    const out = (href: string, key: string) => <p><a href={href} target="_blank" rel="noopener noreferrer" className="fo-inline">{f(key)}</a></p>;
    const both = { private: ROUTES.private, mock: ROUTES.mock };
    const item = (key: string, answer: ReactNode) => ({ key, answer });
    const groups = [
        [
            item("qu_est_ce_que_fide", p("qu_est_ce_que_fide.content")),
            item("parties_examen", <>{p("parties_examen.content.part1")}{list("parties_examen.content.list", 2)}</>),
            item("combien_de_temps_examen", p("combien_de_temps_examen.content")),
            item("ou_et_quand_passer_examen", <>{p("ou_et_quand_passer_examen.content.part1")}{out("https://fide-service.ch/en/proofs/fide-test/", "ou_et_quand_passer_examen.content.link")}<p>{rich("FideFAQ.trainFormat.text", { link: ROUTES.mock })}</p></>),
            item("combien_coute_examen", p("combien_coute_examen.content")),
        ],
        [
            item("de_quel_niveau_besoin", <>{p("de_quel_niveau_besoin.content.part1")}{list("de_quel_niveau_besoin.content.list", 4)}{p("de_quel_niveau_besoin.content.part2")}{out("https://fide-info.ch/doc/708/fideFR_CompetencesLinguistiques.pdf", "de_quel_niveau_besoin.content.link")}<p>{rich("FideFAQ.quickAdvice.text", { link: "#ContactForFIDECourses" })}</p></>),
            item("difficulte_examen", p("difficulte_examen.content")),
            item("duree_obtention_b1", p(...[1, 2, 3, 4].map((n) => `duree_obtention_b1.content.part${n}`))),
        ],
        [
            item("resultats_examen", p("resultats_examen.content")),
            item("validite_examen", p("validite_examen.content")),
            item("nombre_de_passages", p("nombre_de_passages.content.part1", "nombre_de_passages.content.part2")),
        ],
        [
            item("preparation_examen", <>{p("preparation_examen.content.part1", "preparation_examen.content.part2")}<p>{rich("FideFAQ.structuredPath.text", { link: ROUTES.pack })}</p><p>{rich("FideFAQ.guidedPractice.text", both)}</p></>),
            item("sujets_oral_examen", <>{p("sujets_oral_examen.content.part1")}<p>{rich("FideFAQ.oralPractice.text", both)}</p></>),
            item("meilleure_ecole_preparation", <>{p("meilleure_ecole_preparation.content.part1", "meilleure_ecole_preparation.content.part2")}{list("meilleure_ecole_preparation.content.list", 4)}<p><a href="#ContactForFIDECourses" className="fo-inline">{f("meilleure_ecole_preparation.content.link")}</a></p></>),
        ],
    ];
    return (
        <section id="FideFAQ" className="fo-section fo-last">
            <div className="fo-wrap fo-faq">
                <h2 className="fo-h2">{rich("FideFAQ.title")}</h2>
                {groups.map((items, index) => (
                    <div key={index}>
                        <h3>{copy.faq.groups[index]}</h3>
                        <div>
                            {items.map(({ key, answer }) => (
                                <details key={key}>
                                    <summary>{f(`${key}.title`)}</summary>
                                    <div>{answer}</div>
                                </details>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

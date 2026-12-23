import Image from "next/image";
import { ArrowRight, Copy, FileSearch, ListChecks, Mail, PenLine } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { FideCopy } from "../copy";
import { ROUTES } from "../routes";
import { Listening } from "./Listening";
import { Modules } from "./Modules";
import { TimeRuler } from "./TimeRuler";
import type { FideText } from "./ui";
import { Video } from "./Video";

const S = "FidePageStickyExams";
const TASKS = ["le-passe-compose", "prendre-reporter-annuler-un-rendez-vous", "scenarios-types-fide-a2-et-b1-les-loisirs-et-le-sport"];
const ICONS = [Copy, ListChecks, Mail, PenLine, FileSearch];

type Part = { id: string; tone: string; title: string; minutes: number; from: string; video: string; guide: string; link: string; text: FideText; copy: FideCopy; children: ReactNode };

function Epreuve({ id, tone, title, minutes, from, video, guide, link, text: { t, rich }, copy, children }: Part) {
    return (
        <article id={id} className={`fo-epreuve ${tone}`} aria-labelledby={`${id}-title`}>
            <header>
                <div className="fo-wrap">
                    <div>
                        <h3 id={`${id}-title`}>{title}</h3>
                        <p className="fo-minutes">{minutes} {copy.hero.min}</p>
                        <p>{rich(`${S}.${from}.paragraphs.p1`)}</p>
                    </div>
                    <Video id={video} title={t(`${S}.${from}.videoTitle`)} play={copy.play} />
                </div>
            </header>
            <div className="fo-wrap fo-epreuve-body">
                {children}
                <footer>
                    <Link href={`/blog/post/${guide}`} className="fo-link">{t(`${S}.${from}.ctaGuide`)} <ArrowRight aria-hidden size={18} /></Link>
                    <p>{rich(`${S}.${from}.ctaLine.text`, { link })}</p>
                </footer>
            </div>
        </article>
    );
}

export function Epreuves({ text, copy }: { text: FideText; copy: FideCopy }) {
    const { t, rich } = text;
    const names = [copy.hero.speak, copy.hero.listen, copy.hero.readWrite];
    const shared = { text, copy };
    return (
        <section id="whatIsFIDE" className="fo-section fo-epreuves" aria-labelledby="fo-epreuves-title">
            <div className="fo-wrap fo-epreuves-head">
                <h2 id="fo-epreuves-title" className="fo-h2"><mark>{t(`${S}.sectionTitleHighlight`)}</mark> {t(`${S}.sectionTitleSuffix`)}</h2>
                <p className="fo-lead">{t(`${S}.sectionSubtitle`)}</p>
            </div>
            <TimeRuler names={names} unit={copy.hero.min} label={copy.hero.ruler} />

            <Epreuve {...shared} id="parler" tone="is-speak" title={names[0]} minutes={20} from="speaking" video="HJ0gjYlbmAw" guide="2-le-test-fide-la-partie-orale-parler" link={ROUTES.private}>
                <div className="fo-path">
                    <div className="fo-path-start">
                        <p className="fo-path-tag"><b>A2</b> {copy.speaking.always}</p>
                        <h4>{t(`${S}.speaking.a2Tasks.title`)}</h4>
                        <ol>
                            {TASKS.map((image, index) => (
                                <li key={image}>
                                    <Image src={`/images/fide/lessons/${image}.webp`} alt="" width={400} height={400} sizes="(max-width: 760px) 30vw, 260px" />
                                    <p>{rich(`${S}.speaking.a2Tasks.items.${index + 1}`)}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                    <p className="fo-fork"><span>{copy.speaking.or}</span></p>
                    <div className="fo-path-end">
                        <p className="fo-path-tag"><b>A1</b></p>
                        <p>{copy.speaking.a1}</p>
                    </div>
                    <div className="fo-path-end">
                        <p className="fo-path-tag"><b>B1</b></p>
                        <p>{rich(`${S}.speaking.paragraphs.p2`)}</p>
                    </div>
                </div>
                <p className="fo-advice">{rich(`${S}.speaking.paragraphs.p4`)}</p>
            </Epreuve>

            <Epreuve {...shared} id="comprendre" tone="is-listen" title={names[1]} minutes={20} from="listening" video="q2ov3ONIszw" guide="3-le-test-fide-la-partie-orale-comprendre" link={ROUTES.mock}>
                <div className="fo-two">
                    <Listening copy={copy.listening} title={t(`${S}.listening.levelFormat.title`)} formats={["a1", "a2", "b1"].map((level) => rich(`${S}.listening.levelFormat.items.${level}`))} />
                    <div>
                        <h4>{copy.listening.score}</h4>
                        <p className="fo-share" aria-hidden><span className="is-speak"><b>2/3</b> {names[0]}</span><span className="is-listen"><b>1/3</b> {names[1]}</span></p>
                        <p>{rich(`${S}.listening.paragraphs.p3`)}</p>
                        <p>{rich(`${S}.listening.paragraphs.p2`)}</p>
                    </div>
                </div>
            </Epreuve>

            <Epreuve {...shared} id="lire-ecrire" tone="is-write" title={names[2]} minutes={60} from="readWrite" video="aSyBOLTKkcc" guide="4-le-test-fide-lire-et-ecrire" link={ROUTES.pack}>
                <div className="fo-two is-even">
                    <div>
                        <h4>{t(`${S}.readWrite.structure.title`)}</h4>
                        <Modules copy={copy.writing} />
                        <p>{rich(`${S}.readWrite.structure.items.modules`)}</p>
                        <p>{rich(`${S}.readWrite.structure.items.perModule`)}</p>
                    </div>
                    <div>
                        <h4>{copy.writing.tasksTitle}</h4>
                        <ul className="fo-tasks">
                            {copy.writing.tasks.map((task, index) => {
                                const Icon = ICONS[index];
                                return <li key={task}><Icon aria-hidden size={22} /> {task}</li>;
                            })}
                        </ul>
                        <p>{rich(`${S}.readWrite.paragraphs.p3`)}</p>
                    </div>
                </div>
                <p className="fo-advice">{rich(`${S}.readWrite.paragraphs.p4`)}</p>
            </Epreuve>
        </section>
    );
}

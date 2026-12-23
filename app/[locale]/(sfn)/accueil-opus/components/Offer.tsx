import Image from "next/image";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BookFirstMeeting } from "../../fide/components/BookFirstMeeting";
import { fill, type HomeCopy } from "../copy";
import { EXAM_PRICE, PREMIUM_PRICE } from "../data";
import { PACK_PAGE } from "../routes";
import { Counter, ExamDemo, LessonDemo, SceneTabs } from "./Scenes";
import { Circled, marked, Price, Title } from "./ui";
import { Video } from "./Video";

const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";

export function Hero({ copy }: { copy: HomeCopy["hero"] }) {
    return (
        <section className="ho-hero">
            <div className="ho-wrap ho-hero-top">
                <div>
                    <h1>{marked(copy.title)}</h1>
                    <p className="ho-lead">{fill(copy.lead)}</p>
                    <div className="ho-buttons">
                        <Link href="#packs" className="ho-button is-ink">
                            {copy.packs}
                        </Link>
                        <Link href="#entretien" className="ho-button is-white">
                            {copy.book}
                        </Link>
                    </div>
                </div>
                <div className="ho-hero-side">
                    <Video src={`${cloud}fide/videopresentation-soustitres-encode.mp4`} poster="/images/fide-presentation-thumbnail.webp" play={copy.play} label={copy.video} />
                    <p>
                        <Circled className="is-blue">300+</Circled> {copy.learners}
                    </p>
                    <p>
                        <Circled className="is-mint">{fill("98 %")}</Circled> {copy.success}
                    </p>
                </div>
            </div>
            <Counter copy={copy} />
        </section>
    );
}

export function Packs({ copy, classicPrice, lessons }: { copy: HomeCopy["packs"]; classicPrice: number; lessons: number }) {
    return (
        <section id="packs" className="ho-section">
            <div className="ho-wrap">
                <Title>{copy.title}</Title>
                <p className="ho-lead">{fill(copy.lead)}</p>
                <SceneTabs label={copy.pick} />
                <div className="ho-packs">
                    <article className="ho-pack is-classic">
                        <header>
                            <h3>{copy.classic.name}</h3>
                            <p>{copy.classic.goal}</p>
                        </header>
                        <LessonDemo copy={copy.classic} />
                        <ul>
                            {copy.classic.list.map((item) => (
                                <li key={item}>
                                    <Check aria-hidden size={22} strokeWidth={2.6} /> {fill(item, { lessons })}
                                </li>
                            ))}
                        </ul>
                        <footer>
                            <p>
                                <Price value={classicPrice} />
                                {copy.once}
                            </p>
                            <Link href={`${PACK_PAGE}#packs`} className="ho-button is-white">
                                {copy.classic.cta}
                            </Link>
                        </footer>
                    </article>
                    <article className="ho-pack is-premium">
                        <header>
                            <h3>{copy.premium.name}</h3>
                            <p>{copy.premium.goal}</p>
                        </header>
                        <ExamDemo copy={copy.premium} />
                        <ul>
                            <li className="is-all">{fill(copy.premium.includes)}</li>
                            {copy.premium.list.map((item) => (
                                <li key={item}>
                                    <Plus aria-hidden size={22} strokeWidth={2.6} /> {fill(item)}
                                </li>
                            ))}
                        </ul>
                        <footer>
                            <p>
                                <Price value={PREMIUM_PRICE} />
                                {copy.once}
                            </p>
                            <Link href={`${PACK_PAGE}#packs`} className="ho-button is-ink">
                                {copy.premium.cta}
                            </Link>
                        </footer>
                    </article>
                </div>
                <p className="ho-hesitate">
                    <b>{fill(copy.hesitate)}</b> {fill(copy.upgrade, { diff: PREMIUM_PRICE - classicPrice })}
                </p>
            </div>
        </section>
    );
}

export function Compiler({ copy, counts }: { copy: HomeCopy["compiler"]; counts: { scenarios: number; listening: number; modules: number } }) {
    return (
        <section className="ho-section">
            <div className="ho-wrap ho-compiler">
                <div>
                    <p className="ho-only">{copy.only}</p>
                    <Title>{copy.title}</Title>
                    <p className="ho-lead">{fill(copy.text)}</p>
                </div>
                <div className="ho-draw">
                    <Image src="/images/home-opus/compilateur.webp" alt="" width={1200} height={1000} sizes="(max-width: 800px) 92vw, 520px" />
                    <ul>
                        {(["scenarios", "listening", "modules"] as const).map((key) => (
                            <li key={key} className="ho-pile">
                                <b>{counts[key]}</b>
                                {copy.piles[key]}
                            </li>
                        ))}
                    </ul>
                    <svg aria-hidden viewBox="0 0 600 40" preserveAspectRatio="none" fill="none" stroke="currentColor">
                        <path vectorEffect="non-scaling-stroke" strokeWidth="2" strokeDasharray="6 7" d="M128 0C128 28 300 12 300 40M300 0v40M472 0c0 28-172 12-172 40" />
                    </svg>
                    <div className="ho-drawn">
                        <Circled className="is-big">B1</Circled>
                        <p>
                            <b>{copy.result[0]}</b>
                            <span>{copy.result[1]}</span>
                            {fill(copy.result[2])}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function Paths({ copy }: { copy: HomeCopy["paths"] }) {
    const short = ([title, text, cta]: string[], href: string, image: string, size: [number, number], tone: string) => (
        <Link href={href} className={`ho-short is-${tone}`}>
            <div>
                <h3>{title}</h3>
                <p>{fill(text, { exam: EXAM_PRICE })}</p>
                <span className="ho-link">
                    {cta} <ArrowRight aria-hidden size={18} />
                </span>
            </div>
            <Image src={image} alt="" width={size[0]} height={size[1]} sizes="240px" />
        </Link>
    );
    return (
        <section id="entretien" className="ho-section">
            <div className="ho-wrap">
                <Title>{copy.title}</Title>
                <div className="ho-paths">
                    <div className="ho-call">
                        <h3>{copy.call.title}</h3>
                        <p>{fill(copy.call.text)}</p>
                        <BookFirstMeeting label={copy.call.book} className="ho-meet" />
                        <Image src="/images/fide/dashboard/cours-prives.webp" alt="" width={800} height={571} sizes="(max-width: 800px) 90vw, 520px" />
                    </div>
                    {short(copy.exam, "/fide/mock-exams", "/images/fide/dashboard/examen-blanc.webp", [800, 571], "pink")}
                    {short(copy.private, "/fide/private-courses", "/images/home-opus/lecon-privee.webp", [1200, 796], "purple")}
                </div>
            </div>
        </section>
    );
}

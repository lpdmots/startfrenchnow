import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { fill, type PackCopy } from "../copy";
import { Title } from "./ui";

const LINKS: Record<string, string> = { private: "/fide/private-courses", videos: "/fide/videos" };
/** « … des <private>cours privés</private>. » devient un lien. */
const withLinks = (text: string) =>
    text.split(/(<\w+>.*?<\/\w+>)/).map((piece) => {
        const link = piece.match(/^<(\w+)>(.*?)</);
        return link ? (
            <Link key={piece} href={LINKS[link[1]]}>
                {link[2]}
            </Link>
        ) : (
            piece
        );
    });

export function Faq({ copy, diff }: { copy: PackCopy["faq"]; diff: number }) {
    return (
        <section id="faq" className="pfo-section">
            <div className="pfo-wrap pfo-faq">
                <Title>{copy.title}</Title>
                <div>
                    {copy.items.map(([question, answer], index) => (
                        <details key={question} open={index === 0}>
                            <summary>
                                {fill(question)}
                                <Plus aria-hidden size={24} />
                            </summary>
                            <p>{withLinks(fill(answer, { diff }))}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function NextSteps({ copy }: { copy: PackCopy["next"] }) {
    const cards = [
        { text: copy.exam, href: "/fide/mock-exams", art: "/images/fide/dashboard/examen-blanc.webp", tone: "is-yellow" },
        { text: copy.lessons, href: "/fide/private-courses", art: "/images/fide/dashboard/cours-prives.webp", tone: "is-blue" },
    ];
    return (
        <section className="pfo-section pfo-last">
            <div className="pfo-wrap">
                <Title>{copy.title}</Title>
                <div className="pfo-next">
                    {cards.map(({ text: [title, body, cta], href, art, tone }) => (
                        <Link key={href} href={href} className={tone}>
                            <span>
                                <b>{title}</b>
                                <span>{fill(body)}</span>
                                <em>
                                    {cta}
                                    <ArrowRight aria-hidden size={19} />
                                </em>
                            </span>
                            <Image src={art} alt="" width={800} height={571} sizes="240px" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

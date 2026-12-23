import Image from "next/image";
import { ArrowRight, Check, Mic, Target } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { PackCopy } from "../copy";
import { BuyPack } from "./BuyPack";
import { Circled, Price, Title, type Offers } from "./ui";

export function Training({ copy }: { copy: PackCopy["training"] }) {
    return (
        <section className="pfo-wrap pfo-training">
            <Title>{copy.title}</Title>
            <p className="pfo-lead">{copy.lead}</p>
            <div className="pfo-training-grid">
                <article className="pfo-speak">
                    <div>
                        <h3>{copy.speak}</h3>
                        <p>{copy.speakText}</p>
                    </div>
                    <div className="pfo-chat" lang="fr">
                        {copy.chat.map(([line, who]) => (
                            <p key={line} className={`is-${who}`}>
                                {who === "you" ? <Mic aria-hidden size={17} /> : null}
                                {line}
                            </p>
                        ))}
                        <p className="is-fix">
                            <b>{copy.fixLabel}</b>
                            {copy.fix}
                        </p>
                    </div>
                    <Image src="/images/fide/pack-fide-opus/parler.webp" alt="" width={1064} height={677} sizes="(min-width: 900px) 460px, 86vw" />
                </article>
                <article className="is-mint">
                    <div>
                        <h3>{copy.listen}</h3>
                        <p>{copy.listenText}</p>
                    </div>
                    <Image src="/images/fide/dashboard/ecouter.webp" alt="" width={800} height={800} sizes="260px" />
                </article>
                <article className="is-purple">
                    <div>
                        <h3>{copy.write}</h3>
                        <p>{copy.writeText}</p>
                    </div>
                    <Image src="/images/fide/lessons/scenarios-types-fide-ecrit-a2.webp" alt="" width={567} height={636} sizes="260px" />
                </article>
            </div>
            <Link href="/fide/exams" className="pfo-link">
                {copy.all}
                <ArrowRight aria-hidden size={19} />
            </Link>
        </section>
    );
}

export function Verdict({ copy, offers }: { copy: PackCopy; offers: Offers }) {
    const { verdict } = copy;
    return (
        <section className="pfo-wrap pfo-verdict">
            <div className="pfo-sheet">
                <p className="pfo-muted">{verdict.sample}</p>
                <div className="pfo-grades">
                    <div>
                        <Circled className="is-big is-mint" label={verdict.level}>
                            B1
                        </Circled>
                        <p>
                            <b>{verdict.oral}</b>
                            <span>
                                <Check aria-hidden size={18} strokeWidth={3} />
                                {verdict.ready}
                            </span>
                        </p>
                    </div>
                    <div>
                        <Circled className="is-big is-gold" label={verdict.level}>
                            A2
                        </Circled>
                        <p>
                            <b>{verdict.written}</b>
                            <span>
                                <Target aria-hidden size={18} strokeWidth={2.5} />
                                {verdict.almost}
                            </span>
                        </p>
                    </div>
                </div>
                <h3>{verdict.weak}</h3>
                <ol>
                    {verdict.points.map(([title, lesson, slug]) => (
                        <li key={slug}>
                            <Image src={`/images/fide/lessons/${slug}.webp`} alt="" width={120} height={120} sizes="64px" />
                            <span>
                                <b>{title}</b>
                                {lesson}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
            <div className="pfo-verdict-text">
                <Title>{verdict.title}</Title>
                <p className="pfo-lead">{verdict.text}</p>
                <p className="pfo-teacher">
                    <Image src="/images/yoh-coussot-red-small.png" alt="" width={64} height={64} />
                    {verdict.teacher}
                </p>
                <div className="pfo-verdict-buy">
                    <Price value={offers.premium.price} />
                    <BuyPack checkout={offers.premium.checkout} label={copy.premium.choose} owned={copy.owned} soon={copy.premium.soon} tone="ink" />
                </div>
            </div>
            <Image className="pfo-verdict-art" src="/images/fide/pack-fide-opus/resultat-plan.webp" alt="" width={1254} height={1254} sizes="340px" />
        </section>
    );
}

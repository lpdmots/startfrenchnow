import Image from "next/image";
import { ArrowDown } from "lucide-react";
import type { PackCopy } from "../copy";
import { marked, Price, type Offers } from "./ui";

/** Les deux moitiés du titre sont les deux packs : apprendre (bleu), réussir l'examen (jaune). */
export function Hero({ copy, offers }: { copy: PackCopy; offers: Offers }) {
    const { hero } = copy;
    return (
        <section className="pfo-hero">
            <div className="pfo-wrap">
                <h1>
                    <span className="is-classic">
                        {hero.learn[0]} <br />
                        {marked(hero.learn[1])}
                    </span>{" "}
                    <span className="is-premium">
                        {hero.pass[0]} <br />
                        {marked(hero.pass[1])}
                    </span>
                </h1>
                <div className="pfo-duo">
                    <a href="#pack-classic" className="pfo-half is-classic">
                        <span className="pfo-half-head">
                            <b>{copy.classic.name}</b>
                            <Price value={offers.classic.price} />
                        </span>
                        <span className="pfo-half-text">{hero.classic}</span>
                        <span className="pfo-half-go">
                            {hero.see}
                            <ArrowDown aria-hidden size={19} />
                        </span>
                        <Image className="pfo-crowd" src="/images/fide/pack-fide-opus/hero-apprendre.webp" alt="" width={1586} height={992} sizes="(min-width: 900px) 560px, 92vw" priority />
                    </a>
                    <a href="#pack-premium" className="pfo-half is-premium">
                        <span className="pfo-half-head">
                            <b>{copy.premium.name}</b>
                            <Price value={offers.premium.price} />
                        </span>
                        <span className="pfo-half-text">{hero.premium}</span>
                        <span className="pfo-half-go">
                            {hero.see}
                            <ArrowDown aria-hidden size={19} />
                        </span>
                        <Image className="pfo-winner" src="/images/fide/pack-fide-opus/examen-reussi.webp" alt="" width={1582} height={1179} sizes="(min-width: 900px) 440px, 80vw" priority />
                    </a>
                </div>
            </div>
        </section>
    );
}

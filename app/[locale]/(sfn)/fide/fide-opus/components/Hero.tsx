import Image from "next/image";
import { ArrowDown } from "lucide-react";
import type { FideCopy } from "../copy";
import type { FideText } from "./ui";

const IMAGES = "/images/fide/fide-opus";

/** L'ouverture : les 100 minutes du test, en trois champs de couleur à la vraie proportion (20, 20 et 60). */
export function Hero({ text, copy }: { text: FideText; copy: FideCopy["hero"] }) {
    const { t, rich } = text;
    return (
        <section className="fo-hero" aria-labelledby="fo-title">
            <div className="fo-wrap fo-hero-top">
                <h1 id="fo-title">{rich("FidePageHero.title")}</h1>
                <div>
                    <p className="fo-lead">{t("FidePageHero.subtitle")}</p>
                    <div className="fo-buttons">
                        <a href="#fide-overview" className="fo-button is-ink">{t("FidePageHero.cta.primary")}</a>
                        <a href="#fide-hub" className="fo-button">{t("FidePageHero.cta.secondary")}</a>
                    </div>
                </div>
            </div>
            <nav className="fo-day" aria-label={copy.ruler}>
                <div className="fo-fields">
                    <a href="#parler" className="fo-field is-speak">
                        <span><b>{copy.speak}</b><small>20 {copy.min} <ArrowDown aria-hidden size={18} /></small></span>
                        <Image src={`${IMAGES}/parler.webp`} alt="" width={1109} height={1377} sizes="(max-width: 760px) 40vw, 24vw" priority />
                    </a>
                    <a href="#comprendre" className="fo-field is-listen">
                        <span><b>{copy.listen}</b><small>20 {copy.min} <ArrowDown aria-hidden size={18} /></small></span>
                        <Image src={`${IMAGES}/comprendre.webp`} alt="" width={1121} height={1395} sizes="(max-width: 760px) 40vw, 24vw" priority />
                    </a>
                    <a href="#lire-ecrire" className="fo-field is-write">
                        <span><b>{copy.readWrite}</b><small>60 {copy.min} <ArrowDown aria-hidden size={18} /></small></span>
                        <Image src={`${IMAGES}/lire-ecrire.webp`} alt="" width={1771} height={878} sizes="(max-width: 760px) 84vw, 54vw" priority />
                    </a>
                </div>
                <div className="fo-scale" aria-hidden>
                    <ol>
                        {Array.from({ length: 11 }, (_, index) => <li key={index} style={{ "--at": index * 10 } as React.CSSProperties}>{index * 10}</li>)}
                    </ol>
                    <p><span>{copy.oral}</span><span>{copy.written}</span></p>
                </div>
            </nav>
        </section>
    );
}

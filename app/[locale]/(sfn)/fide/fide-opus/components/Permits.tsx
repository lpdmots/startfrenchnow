import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n";
import type { FideText } from "./ui";

const STEPS = [
    { key: "permitB", image: "lessons/l-avion", width: 652, height: 800 },
    { key: "permitC", image: "fide-opus/voisins", width: 1129, height: 1063 },
    { key: "naturalization", image: "lessons/vocabulaire-fetes-et-loisirs", width: 778, height: 800 },
];

/** L'escalier : plus la démarche demande un niveau oral élevé (A1, A2, B1), plus la marche est haute. */
export function Permits({ text: { t, rich }, locale }: { text: FideText; locale: Locale }) {
    const sem = `https://www.sem.admin.ch/sem/${locale}/home/integration-einbuergerung/mein-beitrag/zugewandert/sprache.html`;
    return (
        <section className="fo-section" aria-labelledby="fo-permits">
            <div className="fo-wrap fo-permits">
                <header>
                    <h2 id="fo-permits" className="fo-h2">{rich("FidePermitPath.title")}</h2>
                    <p>{t("FidePermitPath.intro")}</p>
                </header>
                <ol className="fo-stairs">
                    {STEPS.map(({ key, image, width, height }) => (
                        <li key={key}>
                            <Image src={`/images/fide/${image}.webp`} alt="" width={width} height={height} sizes="(max-width: 900px) 40vw, 300px" />
                            <div>
                                <h3>{t(`FidePermitPath.cards.${key}.title`)}</h3>
                                <p className="fo-need">
                                    {t(`FidePermitPath.cards.${key}.level`).split(" + ").map((need) => {
                                        const [level, ...rest] = need.split(" ");
                                        return <span key={need}><b>{level}</b> {rest.join(" ")}</span>;
                                    })}
                                </p>
                                <p>{t(`FidePermitPath.cards.${key}.text`)}</p>
                                <p><b>{t(`FidePermitPath.cards.${key}.preparation`)}</b></p>
                            </div>
                        </li>
                    ))}
                </ol>
                <footer>
                    <p>{t("FidePermitPath.caveat")}</p>
                    <a href={sem} target="_blank" rel="noopener noreferrer" className="fo-link">{t("FidePermitPath.officialSource")} <ArrowUpRight aria-hidden size={18} /></a>
                    <a href="#fide-hub" className="fo-link">{t("FidePermitPath.cta")} <ArrowDown aria-hidden size={18} /></a>
                </footer>
            </div>
        </section>
    );
}

import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { FideCopy } from "../copy";
import { ROUTES } from "../routes";
import { Circled } from "./Circled";
import { Levels } from "./Levels";
import { Marked, type FideText } from "./ui";
import { Video } from "./Video";

export function Overview({ text: { t, rich }, copy }: { text: FideText; copy: FideCopy }) {
    const results = [[copy.results.oral, "B1", copy.results.parts[0]], [copy.results.written, "A2", copy.results.parts[1]]];
    return (
        <section id="fide-overview" className="fo-section">
            <div className="fo-wrap fo-overview">
                <div>
                    <h2 className="fo-h2">{rich("FidePageOverview.title")}</h2>
                    <p>{rich("FidePageOverview.paragraphs.p1Text")}</p>
                    <p>{rich("FidePageOverview.paragraphs.p2Text")}</p>
                    <Link href="/blog/post/1-votre-guide-pratique-pour-reussir-le-test-fide" className="fo-link">
                        {t("FidePageOverview.ctaGuide")} <ArrowRight aria-hidden size={18} />
                    </Link>
                </div>
                <Video id="Cc78NsVrKNY" title={t("FidePageOverview.videoTitle")} play={copy.play} />
                <div className="fo-results">
                    <h3>{copy.results.title}</h3>
                    <dl aria-label={copy.results.example}>
                        {results.map(([name, level, parts], index) => (
                            <div key={name}>
                                <dt><b>{name}</b>{parts}</dt>
                                <dd><Circled className={index ? "is-violet" : ""}>{level}</Circled></dd>
                            </div>
                        ))}
                    </dl>
                    <small>{copy.results.example}</small>
                </div>
            </div>
            <div className="fo-wrap fo-situations">
                <h2 className="fo-h2"><Marked>{copy.levels.title}</Marked></h2>
                <p className="fo-lead">{copy.levels.lead}</p>
                <Levels copy={copy.levels} levels={["a1", "a2", "b1"].map((level) => ({ name: t(`FidePageOverview.levels.${level}.title`), text: t(`FidePageOverview.levels.${level}.text`) }))} />
                <p className="fo-aside">{rich("FidePageOverview.ctaLine.text", { link: ROUTES.private })}</p>
            </div>
        </section>
    );
}

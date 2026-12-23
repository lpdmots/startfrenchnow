import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import type { OpusCopy } from "../copy";
import { EpreuveTabs } from "./EpreuveTabs";
import { richTitle } from "./ui";

export function Epreuves({ copy }: { copy: OpusCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Tests");
    const card = (key: "speaking" | "listening" | "readWrite") => ({
        title: t(`cards.${key}.title`),
        testText: t(`cards.${key}.testText`),
        appText: t(`cards.${key}.appText`),
    });

    return (
        <section id="tests" className="mxo-section">
            <div className="mxo-wrap">
                <div className="mxo-tests-head">
                    <div>
                        <h2 className="mxo-h2">{t.rich("title", richTitle)}</h2>
                        <p className="mxo-lead">{t("subtitle")}</p>
                    </div>
                    <ul className="mxo-checks">
                        {(["structure", "guided", "detailed"] as const).map((key) => (
                            <li key={key}>
                                <i aria-hidden>
                                    <Check size={16} strokeWidth={3} />
                                </i>
                                {t(`checks.${key}`)}
                            </li>
                        ))}
                    </ul>
                </div>
                <EpreuveTabs
                    copy={copy}
                    label={t("badge")}
                    inTest={t("cards.inFideTest")}
                    inApp={t("cards.inApp")}
                    cards={{ speaking: card("speaking"), listening: card("listening"), reading: card("readWrite") }}
                />
            </div>
        </section>
    );
}

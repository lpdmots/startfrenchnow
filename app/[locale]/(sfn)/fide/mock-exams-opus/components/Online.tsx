import { useTranslations } from "next-intl";
import { type MockExamPrice, withPrice } from "../examPriceProps";
import type { OpusCopy } from "../copy";
import { PresentationVideo } from "./PresentationVideo";
import { BuyButton, richTitle } from "./ui";

export function Online({ price, copy }: { price: MockExamPrice; copy: OpusCopy }) {
    const t = useTranslations("Fide.MockExamsPage.Online");
    return (
        <section id="online" className="mxo-section">
            <div className="mxo-wrap">
                <h2 className="mxo-h2">{t.rich("title", richTitle)}</h2>
                <p className="mxo-lead">{t("subtitle")}</p>
                <div className="mxo-online">
                    <PresentationVideo
                        src={`${process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME}mock-exams/videos-presentation/presentation-page-mock-exam.mp4`}
                        poster="/images/thumbnail-mock-exam.webp"
                        playLabel={copy.playVideo}
                        label={copy.videoLabel}
                    />
                    <div>
                        <ol className="mxo-steps">
                            {(["step1", "step2", "step3"] as const).map((step, index) => (
                                <li key={step}>
                                    <i aria-hidden>{index + 1}</i>
                                    <div>
                                        <h3>{t(`steps.${step}.title`)}</h3>
                                        <p>{t(`steps.${step}.text`)}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                        <BuyButton
                            tone="gold"
                            labels={{
                                cta: withPrice(t("cta"), price.amount),
                                ctaUseCredit: t("ctaUseCredit"),
                                ctaDisabled: t("ctaDisabled"),
                                disabledHasCredit: t("disabled.hasCredit"),
                                disabledNoTemplates: t("disabled.noTemplates"),
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

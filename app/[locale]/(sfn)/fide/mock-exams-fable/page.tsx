import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MockExamEligibilityProvider } from "../mock-exams/components/checkout/MockExamEligibilityProvider";
import { PageTimeline } from "./components/PageTimeline";
import { Contact, Faq, Hero, NextSteps, Offer, Online, Reviews, Tape, Tests } from "./components/Sections";
import { fableCopy, SECTION_IDS } from "./copy";
import "./mock-exams-fable.css";

// Version d'essai de /fide/mock-exams, dans le style du tableau de bord et des pages de passation.
// Elle sert à comparer : pas d'indexation, pas de données structurées.
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    const t = await getTranslations({ locale, namespace: "Metadata.FideMockExams" });
    return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

export default async function FideMockExamsFablePage(props: { params: Promise<{ locale: string }> }) {
    const { locale } = await props.params;
    const copy = fableCopy(locale);
    const steps = SECTION_IDS.map((id, i) => ({ id, name: copy.nav.steps[i] }));

    return (
        <div className="eb-root">
            <MockExamEligibilityProvider>
                <Hero copy={copy} />
                <PageTimeline steps={steps} aria={copy.nav.aria} cta={copy.nav.cta} price={copy.nav.price} offerId="eb-tarif" />
                <Tests copy={copy} />
                <Online copy={copy} />
                <Reviews copy={copy} />
                <Tape />
                <Offer copy={copy} />
                <Faq />
                <Contact />
                <NextSteps />
            </MockExamEligibilityProvider>
        </div>
    );
}

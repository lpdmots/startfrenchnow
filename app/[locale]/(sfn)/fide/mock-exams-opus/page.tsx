import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { examUnitPrice } from "./examPrice";
import { MockExamEligibilityProvider } from "../mock-exams/components/checkout/MockExamEligibilityProvider";
import { Hero } from "./components/Hero";
import { ExamThread } from "./components/ExamThread";
import { Epreuves } from "./components/Epreuves";
import { Online } from "./components/Online";
import { Reviews } from "./components/Reviews";
import { Offer } from "./components/Offer";
import { Contact, Faq, NextSteps, Strip } from "./components/Closing";
import { opusCopy } from "./copy";
import "./mock-exams-opus.css";

// PAGE D'ESSAI (22.12.2026) : la page de vente /fide/mock-exams dans le style du tableau de bord FIDE et de la passation.
// Sert à comparer plusieurs propositions. Jamais visible sur le site en ligne ni dans les moteurs de recherche.
export const metadata: Metadata = {
    title: "Examen blanc FIDE · essai Opus",
    robots: { index: false, follow: false },
    alternates: { canonical: "/fide/mock-exams" },
};

export default async function MockExamsOpusPage() {
    if (process.env.VERCEL_ENV === "production") notFound();
    const locale = await getLocale();
    const copy = opusCopy(locale);
    const price = (await examUnitPrice()) ?? { amount: 49, regularAmount: 49, discountPercent: 0 };

    return (
        <div className="mxo">
            <MockExamEligibilityProvider>
                <Hero price={price} copy={copy} />
                <ExamThread labels={copy.nav} amount={price.amount} />
                <Epreuves copy={copy} />
                <Online price={price} copy={copy} />
                <Reviews copy={copy} locale={locale} />
                <Strip />
                <Offer price={price} copy={copy} />
                <Faq />
                <Contact />
                <NextSteps />
            </MockExamEligibilityProvider>
        </div>
    );
}

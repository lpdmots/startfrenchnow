import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { FideCopy } from "../copy";
import { ROUTES } from "../routes";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { Checklist } from "./Checklist";
import { PdfForm } from "./PdfForm";
import type { FideText } from "./ui";
import { Video } from "./Video";

type Props = { text: FideText; copy: FideCopy };

export function Pdf({ text: { t, rich }, copy }: Props) {
    const P = "WhatIsFide.AskForPdf";
    return (
        <section className="fo-section">
            <div className="fo-wrap">
                <div className="fo-pdf">
                    <Image src="/images/fide/fide-opus/guide-pdf.webp" alt="" width={1026} height={1387} sizes="(max-width: 760px) 40vw, 300px" />
                    <div>
                        <h2>{t(`${P}.askTitelBand`)}</h2>
                        <p>{t(`${P}.askDescription`)} {copy.pdf.note}</p>
                    </div>
                    <PdfForm labels={{ email: t(`${P}.emailPlaceholder`), send: t(`${P}.button`), sending: copy.pdf.sending, success: rich(`${P}.successMessage`), error: t(`${P}.errorMessage`) }} />
                </div>
            </div>
        </section>
    );
}

const DOORS = [
    { key: "mockExams", href: ROUTES.mock, image: "/images/fide/dashboard/examen-blanc.webp", width: 800, height: 571 },
    { key: "pack", href: ROUTES.pack, image: "/images/fide/fide-opus/pack.webp", width: 1300, height: 857 },
    { key: "private", href: ROUTES.private, image: "/images/fide/fide-opus/lecon-privee.webp", width: 1200, height: 796 },
];

export function Hub({ text: { t, rich } }: { text: FideText }) {
    return (
        <section id="fide-hub" className="fo-section">
            <div className="fo-wrap">
                <h2 className="fo-h2">{rich("FidePageHub.title")}</h2>
                <p className="fo-lead">{t("FidePageHub.subtitle")}</p>
                <ul id="plans" className="fo-doors">
                    {DOORS.map(({ key, href, image, width, height }) => (
                        <li key={key} className={`is-${key}`}>
                            <Link href={href}>
                                <h3>{t(`FidePageHub.cards.${key}.title`)}</h3>
                                <p>{t(`FidePageHub.cards.${key}.description`)}</p>
                                <span className="fo-button is-ink">{t(`FidePageHub.cards.${key}.cta`)} <ArrowRight aria-hidden size={18} /></span>
                                <Image src={image} alt="" width={width} height={height} sizes="(max-width: 900px) 92vw, 520px" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export function Tips({ text: { t, rich }, copy }: Props) {
    const T = "FidePageTips";
    return (
        <section id="fide-tips" className="fo-section fo-tips">
            <div className="fo-wrap">
                <header>
                    <div>
                        <h2 className="fo-h2">{rich(`${T}.title`)}</h2>
                        <p>{rich(`${T}.intro`)}</p>
                    </div>
                    <Image src="/images/fide/fide-opus/jour-j.webp" alt="" width={720} height={480} sizes="(max-width: 760px) 70vw, 420px" />
                </header>
                <div className="fo-tips-body">
                    <div>
                        <Video id="wMv-bzxLmnk" title={t(`${T}.videoTitle`)} play={copy.play} />
                        <h3>{copy.tips.before}</h3>
                        <dl>
                            {[1, 2, 3].map((tip) => (
                                <div key={tip}><dt>{t(`${T}.tips.${tip}.label`)}</dt><dd>{rich(`${T}.tips.${tip}.text`, { link: ROUTES.mock })}</dd></div>
                            ))}
                        </dl>
                    </div>
                    <Checklist note={copy.tips.saved} groups={["keyPoints", "examDay"].map((group) => ({ title: t(`${T}.${group}.title`), items: [1, 2, 3].map((item) => rich(`${T}.${group}.items.${item}`)) }))} />
                </div>
                <Link href="/blog/post/7-le-test-fide-conseils-et-strategies" className="fo-link">{t(`${T}.ctaArticle`)} <ArrowRight aria-hidden size={18} /></Link>
            </div>
        </section>
    );
}

export function Meeting({ text: { t }, copy }: Props) {
    return (
        <section className="fo-meeting">
            <div className="fo-wrap">
                <div>
                    <h2>{copy.band.title}</h2>
                    <p>{t("ContactForFide.description")}</p>
                    <BookFirstMeeting label={t("HeroFide.buttonPrimary")} className="fo-meet" />
                </div>
                <Image src="/images/fide/fide-opus/yohann.webp" alt="Yohann" width={1100} height={1100} sizes="(max-width: 760px) 80vw, 440px" />
            </div>
        </section>
    );
}

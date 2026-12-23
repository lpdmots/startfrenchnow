import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProductFetch } from "@/app/types/sfn/stripe";
import type { Copy } from "../copy";
import { Hours, type Student } from "./Hours";
import { marked, plain } from "./Pen";

export async function Plans({ copy, product, students, path }: { copy: Copy; product: ProductFetch | null; students: Student[]; path: string }) {
    const t = await getTranslations("Fide");
    const callbackPath = `${path}#plans`;
    const [before, link, after] = copy.hours.client.split(/<\/?link>/);
    return (
        <section id="plans" className="cpo-section cpo-plans">
            <div className="cpo-wrap">
                <div className="cpo-plans-head">
                    <h2>{marked(t.raw("PrivateCoursesPage.offersTitle.text"))}</h2>
                    <p className="cpo-lead">{t("PrivateCoursesPage.offersSubtitle")}</p>
                </div>
                {product ? (
                    <Hours
                        product={product}
                        students={students}
                        copy={copy.hours}
                        offers={copy.offers}
                        callbackPath={callbackPath}
                        labels={{
                            hour: t("PriceSliderFide.slider.hours.single"),
                            hours: t("PriceSliderFide.slider.hours.plural"),
                            bought: `${t("PriceSliderFide.purchasedLessons1").trim()} {n} ${t("PriceSliderFide.purchasedLessons2").trim()}.`,
                            full: t("PriceSliderFide.ctaMaxReached"),
                        }}
                    />
                ) : (
                    <p className="cpo-hours-empty">{copy.hours.unavailable}</p>
                )}
                <div className="cpo-plans-foot">
                    <p>
                        {before}
                        <Link href={`/auth/signIn?callbackUrl=${encodeURIComponent(callbackPath)}`}>{link}</Link>
                        {after}
                    </p>
                    <p>
                        {t("PrivateCoursesPricing.contactHint.text")} <a href="#contact">{t("PrivateCoursesPricing.contactHint.cta")}</a>.
                    </p>
                </div>
            </div>
        </section>
    );
}

/** Cours, autonomie, cours : l'alternance se lit de gauche à droite. */
export async function Mix({ copy }: { copy: Copy["mix"] }) {
    const t = await getTranslations("Fide.PrivateCoursesPricing.mix");
    const lesson = (
        <div className="cpo-mix-lesson">
            <Image src="/images/yoh-coussot-red-small.png" alt="" width={96} height={96} />
            <b>{copy.lesson}</b>
            <span>{t("bullets.3")}</span>
        </div>
    );
    return (
        <section className="cpo-section cpo-mix">
            <div className="cpo-wrap">
                <div className="cpo-mix-row">
                    {lesson}
                    <div className="cpo-mix-alone">
                        <div>
                            <b>{t("bullets.1")}</b>
                            <span>{t("bullets.2")}</span>
                        </div>
                        <Image src="/images/fide/dashboard/reviser.webp" alt="" width={800} height={800} sizes="260px" />
                    </div>
                    {lesson}
                </div>
                <div className="cpo-mix-text">
                    <h3>{plain(t.raw("title")).replace("idéal:", "idéal\u00a0:")}</h3>
                    <div>
                        <p>{t("description")}</p>
                        <Link href="/fide/pack-fide" className="cpo-link">
                            {t("cta")}
                            <ArrowRight aria-hidden size={20} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

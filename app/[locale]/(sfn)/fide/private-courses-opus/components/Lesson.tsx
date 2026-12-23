import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Copy } from "../copy";
import { Correction } from "./Correction";
import { LessonVideo } from "./LessonVideo";
import { marked, plain } from "./Pen";

export async function Lesson({ copy }: { copy: Copy["lesson"] }) {
    const t = await getTranslations("Fide.HowClassLook");
    const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
    return (
        <section className="cpo-section cpo-lesson">
            <div className="cpo-wrap">
                <h2>{marked(`${t.raw("title1")} ${t.raw("title2")}`)}</h2>
                <figure className="cpo-extract">
                    <LessonVideo src={cloud + t("videoKey")} captions={`${cloud}fide/apercu-d-une-classe.vtt`} poster={t("posterImage")} label={copy.video} play={copy.play} />
                    <figcaption>{plain(t.raw("videoDescription"))}</figcaption>
                </figure>
                <div className="cpo-moments">
                    <article className="is-speak">
                        <div className="cpo-moment-text">
                            <h3>{t("steps.oralProduction.title")}</h3>
                            <p>{t("steps.oralProduction.description")}</p>
                        </div>
                        <div className="cpo-try">
                            <Image src="/images/fide/lessons/scenario-type-fide-a2.webp" alt={copy.image} width={615} height={583} sizes="(min-width: 900px) 280px, 60vw" />
                            <div>
                                <small>{copy.example}</small>
                                <h4>{copy.try}</h4>
                                <p>{copy.tryText}</p>
                                <Correction copy={copy} />
                            </div>
                        </div>
                    </article>
                    <article className="is-listen">
                        <Image src="/images/fide/dashboard/ecouter.webp" alt="" width={800} height={800} sizes="230px" />
                        <div>
                            <h3>{t("steps.listeningReading.title")}</h3>
                            <p>{t("steps.listeningReading.description")}</p>
                        </div>
                    </article>
                    <article className="is-home">
                        <Image src="/images/fide/lessons/scenarios-types-fide-ecrit-a2.webp" alt="" width={567} height={600} sizes="230px" />
                        <div>
                            <h3>{t("steps.homeworkExercises.title")}</h3>
                            <p>{t("steps.homeworkExercises.description")}</p>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}

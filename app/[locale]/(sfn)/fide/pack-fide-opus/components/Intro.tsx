import type { PackCopy } from "../copy";
import { PresentationVideo } from "./PresentationVideo";
import { Circled, Title } from "./ui";

export function Intro({ copy }: { copy: PackCopy["intro"] }) {
    const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
    return (
        <section className="pfo-section">
            <div className="pfo-wrap pfo-intro">
                <div>
                    <Title>{copy.title}</Title>
                    <ul className="pfo-points">
                        {copy.points.map(([title, text]) => (
                            <li key={title}>
                                <b>{title}</b>
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="pfo-intro-side">
                    <PresentationVideo src={`${cloud}fide/videopresentation-soustitres-encode.mp4`} poster="/images/fide-presentation-thumbnail.webp" play={copy.play} label={copy.video} />
                    <p className="pfo-proof">
                        <span>
                            <Circled className="is-blue">300+</Circled>
                            {copy.learners}
                        </span>
                        <span>
                            <Circled className="is-mint">98&nbsp;%</Circled>
                            {copy.success}
                        </span>
                    </p>
                </div>
            </div>
        </section>
    );
}

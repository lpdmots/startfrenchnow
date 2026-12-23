import Image from "next/image";
import { Check, Mic, Play, Volume2 } from "lucide-react";
import type { FableCopy } from "../copy";

// Petits écrans dessinés en code, à l'image des pages de passation. Ils sont décoratifs (aria-hidden sur leur parent).
const WAVE = [34, 62, 46, 88, 58, 100, 72, 40, 84, 54, 96, 66, 38, 76, 50, 90, 60, 30, 70, 44, 82, 52];

function ScreenHead({ name, chip, step }: { name: string; chip: string; step: number }) {
    return (
        <div className="eb-screen-head">
            <b>{name}</b>
            <span>{chip}</span>
            <i>
                {[1, 2, 3].map((n) => (
                    <em key={n} className={n < step ? "is-done" : n === step ? "is-current" : undefined} />
                ))}
            </i>
        </div>
    );
}

export function SpeakingPreview({ name, copy }: { name: string; copy: FableCopy["speaking"] }) {
    return (
        <div className="eb-screen">
            <ScreenHead name={name} chip={copy.chip} step={2} />
            <div className="eb-bubble">
                <Image src="/images/yoh-coussot-red-small.png" alt="" width={40} height={40} />
                <p>
                    {copy.examiner}
                    <Volume2 size={17} />
                </p>
            </div>
            <div className="eb-rec">
                <span className="eb-rec-btn">
                    <Mic size={22} />
                </span>
                <span className="eb-wave">
                    {WAVE.map((height, i) => (
                        <i key={i} style={{ height: `${height}%`, animationDelay: `${-i * 0.11}s` }} />
                    ))}
                </span>
                <span className="eb-rec-time">0:24</span>
            </div>
            <div className="eb-transcript">
                <small>
                    {copy.transcriptLabel}
                    <span>{copy.tries}</span>
                </small>
                <p>{copy.transcript}</p>
            </div>
        </div>
    );
}

const OPTIONS = [
    { letter: "A", src: "/images/fide/lessons/la-banque.webp" },
    { letter: "B", src: "/images/fide/lessons/la-poste-2.webp" },
    { letter: "C", src: "/images/fide/lessons/telephoner.webp" },
];

export function ListeningPreview({ name, copy }: { name: string; copy: FableCopy["listening"] }) {
    return (
        <div className="eb-screen">
            <ScreenHead name={name} chip={copy.chip} step={2} />
            <div className="eb-segs">
                <span className="is-done">
                    <Check size={15} strokeWidth={3} />
                    {copy.audio} 1
                </span>
                <span className="is-current">
                    {copy.audio} 2<i />
                </span>
                <span>{copy.audio} 3</span>
            </div>
            <div className="eb-listen">
                <span className="eb-listen-play">
                    <Play size={20} />
                </span>
                <p>
                    <b>{copy.question}</b>
                    <small>{copy.playing}</small>
                </p>
            </div>
            <div className="eb-options">
                {OPTIONS.map((option) => (
                    <span key={option.letter} className={option.letter === "B" ? "is-picked" : undefined}>
                        <Image src={option.src} alt="" width={150} height={150} />
                        <b>{option.letter}</b>
                    </span>
                ))}
            </div>
        </div>
    );
}

export function ReadWritePreview({ name, copy }: { name: string; copy: FableCopy["readWrite"] }) {
    return (
        <div className="eb-screen">
            <ScreenHead name={name} chip={copy.chip} step={1} />
            <div className="eb-rw">
                <div className="eb-doc">
                    <b>{copy.docTitle}</b>
                    <small>{copy.docMeta}</small>
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
                <div className="eb-answer">
                    <small>{copy.task}</small>
                    <p>
                        {copy.answer}
                        <i />
                    </p>
                    <span>
                        <Check size={15} strokeWidth={3} />
                        {copy.saved}
                        <em>{copy.words}</em>
                    </span>
                </div>
            </div>
        </div>
    );
}

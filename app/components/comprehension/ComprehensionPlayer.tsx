"use client";

import "./comprehension.css";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { AlignLeft, ArrowRight, Check, ChevronDown, ChevronLeft, Headphones, Info, Minus, Pause, Play, RotateCcw, Square, TriangleAlert, Trophy, X } from "lucide-react";
import urlFor from "@/app/lib/urlFor";
import { shuffleArray } from "@/app/lib/utils";
import { evaluateB1Answer, updateUserProgress } from "@/app/serverActions/fideExamActions";
import type { Exam, Response, ResponseB1, Track } from "@/app/types/fide/exam";
import type { ExamLog } from "@/app/types/sfn/auth";
import { ConfettiFireworks } from "../ui/ConfettiFireworks";
import OralAnswer from "./OralAnswer";
import { boldMarkup, highlightAnswer } from "./highlight";
import { createAudioWakeUp } from "./audioWakeUp";

// Sur le site : comme à l'examen, avec le texte sur demande (la question ne compte plus) et la correction après chaque question.
// Dans l'examen blanc (embedded) : pas de texte, pas de correction ni de score avant le bilan de l'épreuve.
type Screen = "run" | "result";
type Phase = "idle" | "situation" | "question" | "audio" | "question2" | "answer" | "replay" | "feedback";
type OralResult = { said: string; score: number; feedback?: string };
type Question = { question: Track; audio: Track; options: Response[]; b1?: ResponseB1 };

const cloudFrontDomain = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME;
const audioUrl = (src: string) => `${cloudFrontDomain}${src}`;
const SITUATION_INTRO_SRC = "/audio/situation-intro.mp3";
const TEACHER_AVATAR = "/images/lesson-teacher.png";

// Pistes rangées dans l'ordre Situation, Question 1, Audio 1… ; on les cherche par leur titre, avec l'ordre en secours.
const findTrack = (tracks: Track[], kind: "question" | "audio", n: number) =>
    tracks.find((t) => new RegExp(`^\\s*${kind}\\s*${n}\\b`, "i").test(t.title ?? "")) ?? tracks[kind === "question" ? 2 * n - 1 : 2 * n];

const buildQuestions = (exam: Exam): Question[] => {
    const tracks = exam.tracks ?? [];
    const responses = exam.responses ?? [];
    return [1, 2, 3].map((n) => ({
        question: findTrack(tracks, "question", n),
        audio: findTrack(tracks, "audio", n),
        options: shuffleArray(responses.slice((n - 1) * 3, n * 3)),
        b1: exam.responsesB1?.[n - 1],
    }));
};

const isOralExam = (exam: Exam) => exam.levels?.[0] === "B1";
const setAt = <T,>(list: T[], index: number, value: T) => list.map((v, i) => (i === index ? value : v));

export default function ComprehensionPlayer({
    exam,
    onClose,
    bestScore,
    onNext,
    userId,
    setLogs,
    onExamCompleted,
    embedded,
}: {
    exam: Exam;
    onClose?: () => void;
    bestScore?: number | null;
    onNext?: () => void;
    userId?: string;
    setLogs?: (logs: ExamLog[]) => void;
    onExamCompleted?: (payload: { examId: string; score: number; max: number }) => void;
    // Examen blanc : le lecteur se place dans la page de l'épreuve (pas en plein écran), sans score à la fin du scénario.
    embedded?: { isLast: boolean };
}) {
    const oral = isOralExam(exam);
    const mockExam = !!embedded;
    const situationTrack = exam.tracks?.[0];
    const [questions, setQuestions] = useState<Question[]>(() => buildQuestions(exam));

    const [screen, setScreen] = useState<Screen>("run");
    const [step, setStep] = useState(0); // 0 = situation, 1 à 3 = questions
    const [phase, setPhase] = useState<Phase>("idle");
    const [heard, setHeard] = useState(false);
    const [replaysLeft, setReplaysLeft] = useState(1);
    const [selected, setSelected] = useState<number | null>(null);
    const [picks, setPicks] = useState<(number | null)[]>([null, null, null]);
    const [oralResults, setOralResults] = useState<(OralResult | null)[]>([null, null, null]);
    // Texte lu avant de répondre : la question ne compte pas.
    const [helped, setHelped] = useState<boolean[]>([false, false, false]);
    const [textPanel, setTextPanel] = useState<"closed" | "warning" | "open">("closed");
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [confirmQuit, setConfirmQuit] = useState(false);
    const [openReview, setOpenReview] = useState<number | null>(null);
    // Résultat : quel audio on réécoute (pour pouvoir l'arrêter).
    const [listening, setListening] = useState<number | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const queueRef = useRef<string[]>([]);
    // Plusieurs fichiers à la suite (intro + situation) remplissent une seule barre : on connaît leurs durées à l'avance.
    const listRef = useRef<{ srcs: string[]; index: number }>({ srcs: [], index: 0 });
    const durationsRef = useRef<Map<string, number>>(new Map());
    const queueDoneRef = useRef<(() => void) | null>(null);
    const timersRef = useRef<number[]>([]);
    const backPhaseRef = useRef<Phase>("answer");
    const savedAttemptRef = useRef(false);
    // Réveil de la sortie son (écouteurs Bluetooth…) avant le premier audio, pour ne pas en perdre le début.
    const wakeUpRef = useRef<ReturnType<typeof createAudioWakeUp> | null>(null);
    // Pendant ce réveil, l'audio est seulement débloqué (muet) : ses événements ne comptent pas.
    const primingRef = useRef(false);
    // Chaque lecture lancée ou arrêtée change ce numéro : une lecture en attente de réveil sait si elle est encore voulue.
    const playTokenRef = useRef(0);

    // La page derrière ne défile plus pendant l'épreuve (en plein écran seulement).
    useEffect(() => {
        if (embedded) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [embedded]);

    /* ---------------- Audio ---------------- */
    const later = (fn: () => void, ms: number) => {
        timersRef.current.push(window.setTimeout(fn, ms));
    };
    const clearTimers = () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
    };

    const playNext = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const next = queueRef.current.shift();
        if (!next) {
            setPlaying(false);
            const done = queueDoneRef.current;
            queueDoneRef.current = null;
            done?.();
            return;
        }
        audio.src = next;
        listRef.current.index = listRef.current.srcs.length - queueRef.current.length - 1;
        if (listRef.current.index === 0) setProgress(0);
        // Si le navigateur bloque la lecture, le bouton Lecture reste là pour la lancer.
        audio.play().catch(() => setPlaying(false));
    }, []);

    const playList = (srcs: string[], done?: () => void) => {
        const token = ++playTokenRef.current;
        queueRef.current = [...srcs];
        listRef.current = { srcs: [...srcs], index: 0 };
        if (srcs.length > 1) {
            srcs.forEach((src) => {
                if (durationsRef.current.has(src)) return;
                const probe = new Audio();
                probe.preload = "metadata";
                probe.addEventListener("loadedmetadata", () => durationsRef.current.set(src, probe.duration), { once: true });
                probe.src = src;
            });
        }
        queueDoneRef.current = done ?? null;

        // Appelé dans le clic : on lance le réveil de la sortie son tout de suite.
        wakeUpRef.current ??= createAudioWakeUp();
        const ready = wakeUpRef.current.wake();
        const audio = audioRef.current;
        if (!ready || !audio || !srcs[0]) {
            playNext();
            return;
        }
        // Sortie pas encore prête : on débloque l'audio pendant le clic (sinon l'iPhone refusera de le lancer plus tard),
        // sans le faire entendre, puis on le lance quand la sortie est réveillée.
        primingRef.current = true;
        setPlaying(true);
        audio.muted = true;
        audio.src = srcs[0];
        audio.play().catch(() => undefined);
        audio.pause();
        ready.then(() => {
            if (playTokenRef.current !== token) return;
            audio.muted = false;
            primingRef.current = false;
            playNext();
        });
    };

    const stopAudio = () => {
        playTokenRef.current++;
        if (primingRef.current && audioRef.current) audioRef.current.muted = false;
        primingRef.current = false;
        audioRef.current?.pause();
        queueRef.current = [];
        queueDoneRef.current = null;
        setPlaying(false);
    };

    useEffect(() => {
        const audio = new Audio();
        audio.preload = "auto";
        audioRef.current = audio;
        const onEnded = () => playNext();
        const onTime = () => {
            if (!audio.duration) return;
            const { srcs, index } = listRef.current;
            if (srcs.length < 2) {
                setProgress(audio.currentTime / audio.duration);
                return;
            }
            durationsRef.current.set(srcs[index], audio.duration);
            const known = srcs.map((src) => durationsRef.current.get(src));
            if (known.every((d) => d && Number.isFinite(d))) {
                const total = (known as number[]).reduce((a, b) => a + b, 0);
                const before = (known as number[]).slice(0, index).reduce((a, b) => a + b, 0);
                setProgress((before + audio.currentTime) / total);
            } else {
                // Durées pas encore connues : chaque fichier compte pour une part égale.
                setProgress((index + audio.currentTime / audio.duration) / srcs.length);
            }
        };
        const onPlay = () => !primingRef.current && setPlaying(true);
        const onPause = () => !primingRef.current && setPlaying(false);
        audio.addEventListener("ended", onEnded);
        audio.addEventListener("timeupdate", onTime);
        audio.addEventListener("play", onPlay);
        audio.addEventListener("pause", onPause);
        return () => {
            audio.pause();
            audio.removeEventListener("ended", onEnded);
            audio.removeEventListener("timeupdate", onTime);
            audio.removeEventListener("play", onPlay);
            audio.removeEventListener("pause", onPause);
            timersRef.current.forEach((id) => window.clearTimeout(id));
            audioRef.current = null;
            wakeUpRef.current?.sleep();
        };
    }, [playNext]);

    const togglePause = () => {
        if (phase === "idle") {
            begin();
            return;
        }
        const audio = audioRef.current;
        if (!audio || !audio.src || primingRef.current) return;
        if (audio.paused) audio.play().catch(() => undefined);
        else audio.pause();
    };

    /* ---------------- Déroulé : tout s'enchaîne comme à l'examen ---------------- */
    const startPhase = (next: Phase, n: number) => {
        setPhase(next);
        setProgress(0);
        const q = questions[n - 1];
        switch (next) {
            case "situation":
                playList([SITUATION_INTRO_SRC, ...(situationTrack?.src ? [audioUrl(situationTrack.src)] : [])], () =>
                    later(() => {
                        setStep(1);
                        startPhase("question", 1);
                    }, 1500),
                );
                break;
            case "question":
                playList([audioUrl(q.question.src)], () => later(() => startPhase("audio", n), 700));
                break;
            case "audio":
                playList([audioUrl(q.audio.src)], () => {
                    setHeard(true);
                    later(() => startPhase("question2", n), 1500);
                });
                break;
            case "question2":
                playList([audioUrl(q.question.src)], () => startPhase("answer", n));
                break;
            case "replay":
                playList([audioUrl(q.audio.src)], () => startPhase(backPhaseRef.current, n));
                break;
            default:
                break;
        }
    };

    const resetAttempt = () => {
        clearTimers();
        stopAudio();
        setQuestions(buildQuestions(exam));
        setStep(0);
        setPhase("idle");
        setHeard(false);
        setReplaysLeft(1);
        setSelected(null);
        setPicks([null, null, null]);
        setOralResults([null, null, null]);
        setHelped([false, false, false]);
        setTextPanel("closed");
        setProgress(0);
        setOpenReview(null);
        setListening(null);
        savedAttemptRef.current = false;
    };

    const begin = () => {
        resetAttempt();
        setScreen("run");
        // Appelé dans le clic : le navigateur autorise le son.
        startPhase("situation", 0);
    };

    const isFeedback = phase === "feedback" || (phase === "replay" && backPhaseRef.current === "feedback");
    // On peut répondre dès le début de l'audio : les plus rapides n'attendent pas la fin.
    const answerOpen = step > 0 && !isFeedback && ["audio", "question2", "answer", "replay"].includes(phase);

    // Une réécoute avant de répondre, comme à l'examen ; autant qu'on veut pendant la correction.
    const canReplay = step > 0 && (phase === "feedback" || (heard && ["question2", "answer", "replay"].includes(phase) && replaysLeft > 0 && !isFeedback));

    const replay = () => {
        if (!canReplay) return;
        if (phase !== "feedback") setReplaysLeft((r) => r - 1);
        backPhaseRef.current = phase === "feedback" ? "feedback" : "answer";
        clearTimers();
        stopAudio();
        startPhase("replay", step);
    };

    const goNext = () => {
        clearTimers();
        stopAudio();
        setSelected(null);
        setHeard(false);
        setReplaysLeft(1);
        setTextPanel("closed");
        if (step >= 3) {
            setScreen("result");
            return;
        }
        const n = step + 1;
        setStep(n);
        startPhase("question", n);
    };

    const afterAnswer = () => {
        clearTimers();
        stopAudio();
        setTextPanel("closed");
        if (mockExam) goNext();
        else setPhase("feedback");
    };

    const validateImage = () => {
        if (selected == null) return;
        setPicks((p) => setAt(p, step - 1, selected));
        afterAnswer();
    };

    const submitOral = async (said: string): Promise<string | null> => {
        const q = questions[step - 1];
        if (!q.b1) return "La correction de cette question n'est pas disponible.";
        const res = await evaluateB1Answer({ audioText: q.audio.text, answerText: said, responseB1: q.b1, question: q.question.text });
        if ("error" in res) return "La correction n'a pas marché. Réessayez dans un instant.";
        setOralResults((r) => setAt(r, step - 1, { said, score: res.score, feedback: res.feedback }));
        afterAnswer();
        return null;
    };

    // Texte de l'audio : seulement à l'entraînement, après l'avoir entendu, et avec un avertissement.
    const canAskText = !mockExam && step > 0 && heard && !isFeedback;
    const onTextButton = () => {
        if (!canAskText) return;
        if (textPanel !== "closed") setTextPanel("closed");
        else setTextPanel(helped[step - 1] ? "open" : "warning");
    };
    const revealText = () => {
        setHelped((h) => setAt(h, step - 1, true));
        setTextPanel("open");
    };

    /* ---------------- Score et sauvegarde ---------------- */
    const pointsOf = useCallback(
        (i: number) => {
            if (helped[i]) return 0;
            if (oral) return oralResults[i]?.score ?? 0;
            const p = picks[i];
            return p != null && questions[i]?.options[p]?.isCorrect ? 1 : 0;
        },
        [helped, oral, oralResults, picks, questions],
    );
    const score = useMemo(() => [0, 1, 2].reduce((sum, i) => sum + pointsOf(i), 0), [pointsOf]);

    const firstToReview = () => {
        for (let i = 0; i < 3; i++) if (pointsOf(i) < 1) return i;
        return null;
    };

    // Fin de l'épreuve : la sortie son n'a plus besoin d'être gardée éveillée (une réécoute la réveillera).
    useEffect(() => {
        if (screen === "result") wakeUpRef.current?.sleep();
    }, [screen]);

    useEffect(() => {
        if (screen !== "result" || savedAttemptRef.current) return;
        savedAttemptRef.current = true;
        setOpenReview(firstToReview());
        // Dans l'examen blanc, le score part quand l'élève passe au scénario suivant.
        if (embedded) return;
        onExamCompleted?.({ examId: exam._id, score, max: 3 });
        if (!userId) return;
        updateUserProgress("pack_fide", "examLogs", exam._id, score)
            .then((logs) => {
                if (logs && setLogs) setLogs(logs as ExamLog[]);
            })
            .catch((error) => console.error("Unable to save exam progress:", error));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [screen]);

    /* ---------------- Fermer ---------------- */
    const requestClose = () => {
        if (screen === "run" && phase !== "idle") {
            audioRef.current?.pause();
            setConfirmQuit(true);
        } else {
            onClose?.();
        }
    };

    const cancelQuit = () => {
        setConfirmQuit(false);
        const audio = audioRef.current;
        if (audio?.src && audio.paused && !["answer", "feedback"].includes(phase) && audio.currentTime < (audio.duration || Infinity)) {
            audio.play().catch(() => undefined);
        }
    };

    /* ---------------- Clavier ---------------- */
    const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => undefined);
    keyHandlerRef.current = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (e.key === "Escape" && !embedded) {
            if (confirmQuit) cancelQuit();
            else requestClose();
            return;
        }
        if (screen !== "run" || confirmQuit || target?.closest("textarea, input")) return;
        if (e.key === " " && !target?.closest("button")) {
            e.preventDefault();
            togglePause();
        }
        if (!oral && answerOpen && !isFeedback && ["1", "2", "3"].includes(e.key)) setSelected(Number(e.key) - 1);
        if (e.key === "Enter" && !oral && selected != null && answerOpen && !isFeedback && !target?.closest("button")) validateImage();
    };
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => keyHandlerRef.current(e);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    /* ---------------- Rendu ---------------- */
    const heading = exam.description || exam.title;
    const levelLabel = exam.levels?.includes("all") ? "A1➝B1" : exam.levels?.join(", ");
    const sceneSrc = exam.image ? urlFor(exam.image).width(900).url() : "";
    const thumbSrc = exam.image ? urlFor(exam.image).width(200).url() : "";
    const current = step > 0 ? questions[step - 1] : undefined;

    const steps = (
        <ol className="cp-steps" aria-label="Étapes">
            {["Situation", "Question 1", "Question 2", "Question 3", embedded ? "Fin" : "Résultat"].map((label, i) => {
                const now = screen === "result" ? 4 : step;
                const state = i < now ? "is-done" : i === now ? "is-now" : "";
                return (
                    <li key={label} className={state} aria-current={i === now ? "step" : undefined}>
                        <span className="cp-dot">{i < now ? <Check size={16} strokeWidth={3} /> : i === 0 ? "S" : i === 4 ? <Trophy size={15} strokeWidth={2.4} /> : i}</span>
                        <span className="cp-step-label">{label}</span>
                    </li>
                );
            })}
        </ol>
    );

    return (
        <div
            className={`cp-root ${embedded ? "is-embedded" : ""}`}
            role={embedded ? "region" : "dialog"}
            aria-modal={embedded ? undefined : true}
            aria-label={`Compréhension orale : ${heading}`}
        >
            <div className="cp-shell">
                {!embedded && (
                <div className="cp-top">
                    <button className="cp-link" onClick={requestClose}>
                        <ChevronLeft size={18} />
                        <span>{screen === "run" ? "Quitter" : "Examens"}</span>
                    </button>
                    <div className="cp-top-mid">
                        <b>{heading}</b>
                        <span>{levelLabel} · Comprendre</span>
                    </div>
                    <span className="cp-top-spacer" aria-hidden="true" />
                </div>
                )}

                {steps}

                {screen === "run" && (
                    <div className="cp-main">
                        <div className="cp-col">
                            <Player
                                step={step}
                                phase={phase}
                                isFeedback={isFeedback}
                                answered={isFeedback || (!oral && selected != null)}
                                thumbSrc={thumbSrc}
                                playing={playing}
                                progress={progress}
                                canReplay={canReplay}
                                replaysLeft={replaysLeft}
                                showTextButton={!mockExam}
                                canAskText={canAskText}
                                textPressed={textPanel !== "closed"}
                                onTextButton={onTextButton}
                                onTogglePause={togglePause}
                                onReplay={replay}
                            />
                            {phase === "idle" && <StartNote oral={oral} mockExam={mockExam} bestScore={bestScore} />}
                            {textPanel === "warning" && canAskText && (
                                <section className="cp-note cp-fade" aria-live="polite">
                                    <div className="cp-note-h">
                                        <Info size={18} /> À l&apos;examen, vous n&apos;aurez pas le texte.
                                    </div>
                                    <p>Si vous le lisez maintenant, cette question ne comptera pas dans votre score.</p>
                                    <div className="cp-note-actions">
                                        <button className="cp-btn cp-btn-line" onClick={() => setTextPanel("closed")}>
                                            Non, je réécoute
                                        </button>
                                        <button className="cp-btn cp-btn-dark" onClick={revealText}>
                                            Lire le texte
                                        </button>
                                    </div>
                                </section>
                            )}
                            {textPanel === "open" && canAskText && current && (
                                <section className="cp-panel cp-fade" aria-label="Texte de l'audio">
                                    <span className="cp-lab">Ce que dit la personne · question non comptée</span>
                                    {current.audio.text}
                                </section>
                            )}
                            {/* B1 : l'explication sous le lecteur, le verdict à droite. */}
                            {isFeedback && current && oral && <Explanation question={current} helped={helped[step - 1]} isLast={step === 3} onNext={goNext} />}
                        </div>
                        <div className="cp-col">
                            {step === 0 && <div className="cp-scene cp-fade">{sceneSrc && <Image src={sceneSrc} alt="" width={900} height={700} priority />}</div>}
                            {current && !oral && (
                                <ImageAnswers
                                    key={step}
                                    question={current}
                                    open={answerOpen}
                                    isFeedback={isFeedback}
                                    pick={picks[step - 1]}
                                    selected={selected}
                                    onSelect={setSelected}
                                    onValidate={validateImage}
                                    validateLabel="Valider ma réponse"
                                />
                            )}
                            {/* A1-A2 : l'explication sous les images. */}
                            {isFeedback && current && !oral && <Explanation question={current} helped={helped[step - 1]} isLast={step === 3} onNext={goNext} />}
                            {current && oral && !isFeedback && (
                                <OralAnswer
                                    key={step}
                                    open={answerOpen}
                                    onBeforeRecord={() => {
                                        clearTimers();
                                        stopAudio();
                                        setPhase("answer");
                                    }}
                                    onSubmit={submitOral}
                                />
                            )}
                            {current && oral && isFeedback && <OralVerdict question={current} result={oralResults[step - 1]} />}
                        </div>
                    </div>
                )}

                {screen === "result" && embedded && (
                    <ScenarioDone isLast={embedded.isLast} onContinue={() => onExamCompleted?.({ examId: exam._id, score, max: 3 })} />
                )}

                {screen === "result" && !embedded && (
                    <Result
                        score={score}
                        oral={oral}
                        questions={questions}
                        picks={picks}
                        oralResults={oralResults}
                        helped={helped}
                        openReview={openReview}
                        listening={playing ? listening : null}
                        onToggleReview={(i) => {
                            stopAudio();
                            setListening(null);
                            setOpenReview((o) => (o === i ? null : i));
                        }}
                        onListen={(i) => {
                            const stop = playing && listening === i;
                            stopAudio();
                            setListening(stop ? null : i);
                            if (!stop) playList([audioUrl(questions[i].audio.src)], () => setListening(null));
                        }}
                        onRestart={begin}
                        onNext={onNext}
                    />
                )}
            </div>

            {confirmQuit && (
                <div className="cp-modal" onClick={(e) => e.target === e.currentTarget && cancelQuit()}>
                    <div className="cp-modal-box" role="alertdialog" aria-labelledby="cp-quit-title">
                        <h2 id="cp-quit-title">Quitter l&apos;examen ?</h2>
                        <p>Vous perdrez les réponses de cet essai. Votre meilleur score est gardé.</p>
                        <div className="cp-modal-row">
                            <button className="cp-btn cp-btn-line" onClick={cancelQuit} autoFocus>
                                Continuer l&apos;examen
                            </button>
                            <button
                                className="cp-btn cp-btn-dark"
                                onClick={() => {
                                    clearTimers();
                                    stopAudio();
                                    onClose?.();
                                }}
                            >
                                Quitter
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ================================================================== */

const Stars = ({ value }: { value: number }) => (
    <span className="cp-stars" aria-label={`${String(value).replace(".", ",")} sur 3`}>
        {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="0 0 24 24" className={value >= i + 1 ? "" : "is-off"} aria-hidden="true">
                <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
            </svg>
        ))}
    </span>
);

// Avant de commencer : quelques phrases sous le lecteur, seulement ce que la barre ne montre pas. La situation n'est pas écrite : on l'écoute.
function StartNote({ oral, mockExam, bestScore }: { oral: boolean; mockExam: boolean; bestScore?: number | null }) {
    return (
        <section className="cp-intro cp-fade" aria-label="Avant de commencer">
            <div className="cp-intro-text">
                <p>
                    On fait comme à l&apos;examen : <b>rien n&apos;est écrit</b>. Je pose la question, vous écoutez l&apos;audio, puis je répète la
                    question.
                </p>
                <p>{`${oral ? "Ensuite, vous répondez à l'oral, en 30 secondes." : "Ensuite, vous choisissez la bonne image."} Vous pouvez réécouter l'audio une fois.`}</p>
                {!mockExam && (
                    <p>
                        Vous bloquez ? Le bouton <b>Texte</b> montre ce qui est dit, mais la question ne compte plus.
                    </p>
                )}
            </div>
            <p className="cp-intro-meta">
                <span className="cp-intro-ear">
                    <Headphones size={16} /> Mettez vos écouteurs · environ 3 minutes
                </span>
                {bestScore != null && (
                    <span className="cp-intro-best">
                        Meilleur score <Stars value={bestScore} />
                    </span>
                )}
            </p>
        </section>
    );
}

// Le lecteur garde toujours la même forme : un titre d'une ligne, une barre en étapes, les mêmes boutons.
function Player({
    step,
    phase,
    isFeedback,
    answered,
    thumbSrc,
    playing,
    progress,
    canReplay,
    replaysLeft,
    showTextButton,
    canAskText,
    textPressed,
    onTextButton,
    onTogglePause,
    onReplay,
}: {
    step: number;
    phase: Phase;
    isFeedback: boolean;
    answered: boolean;
    thumbSrc: string;
    playing: boolean;
    progress: number;
    canReplay: boolean;
    replaysLeft: number;
    showTextButton: boolean;
    canAskText: boolean;
    textPressed: boolean;
    onTextButton: () => void;
    onTogglePause: () => void;
    onReplay: () => void;
}) {
    const titles: Partial<Record<Phase, string>> = {
        idle: "Lancez l'écoute",
        situation: "Écoutez la situation",
        question: "Écoutez la question",
        audio: "Écoutez l'audio",
        question2: "Écoutez la question",
        replay: "Écoutez l'audio",
        answer: "À vous de répondre",
        feedback: "Correction",
    };
    // La situation et la question 1 partagent la même barre : le cadre ne change pas entre les deux.
    const withSituation = step <= 1;
    const segments = withSituation ? ["Situation", "Question", "Audio", "Question", "Réponse"] : ["Question", "Audio", "Question", "Réponse"];
    const offset = withSituation ? 1 : 0;
    const last = segments.length - 1;
    const nowIndex =
        step === 0 ? 0 : offset + (phase === "question" ? 0 : phase === "audio" || phase === "replay" ? 1 : phase === "question2" ? 2 : 3);
    // « Réponse » ne se remplit qu'une fois la réponse choisie.
    const fillOf = (i: number) => {
        if (isFeedback) return 1;
        if (i === last) return answered ? 1 : 0;
        if (phase === "replay" && i > nowIndex) return 1;
        if (i < nowIndex) return 1;
        if (i > nowIndex) return 0;
        return progress;
    };
    const idle = (phase === "answer" || phase === "feedback") && !playing;

    return (
        <section className="cp-player" aria-label="Lecteur">
            <div className="cp-thumb">{thumbSrc && <Image src={thumbSrc} alt="" width={200} height={200} />}</div>
            <div className="cp-player-body">
                <h2 className="cp-ph-t" aria-live="polite">
                    {titles[phase] ?? ""}
                </h2>
                <ol className="cp-segs" style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }} aria-hidden="true">
                    {segments.map((name, i) => (
                        <li key={i} className={i === nowIndex && !isFeedback ? "is-now" : fillOf(i) >= 1 ? "is-done" : ""}>
                            <span className="cp-seg">
                                <span style={{ width: `${Math.round(fillOf(i) * 100)}%` }} />
                            </span>
                            <span className="cp-seg-label">{name}</span>
                        </li>
                    ))}
                </ol>
                <div className="cp-ctrls">
                    <button className={`cp-play ${phase === "idle" ? "is-start" : ""}`} onClick={onTogglePause} disabled={idle} aria-label={phase === "idle" ? "Commencer l'écoute" : playing ? "Pause" : "Lecture"} autoFocus={phase === "idle"}>
                        {playing ? <Pause size={24} /> : <Play size={24} />}
                    </button>
                    <button className="cp-chip" onClick={onReplay} disabled={!canReplay}>
                        <RotateCcw size={18} /> Réécouter
                        {!isFeedback && replaysLeft > 0 && <span className="cp-cnt">1 fois</span>}
                    </button>
                    {showTextButton && (
                        <button className="cp-chip" onClick={onTextButton} aria-pressed={textPressed} disabled={!canAskText}>
                            <AlignLeft size={18} /> Texte
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}

function Explanation({ question, helped, isLast, onNext }: { question: Question; helped: boolean; isLast: boolean; onNext: () => void }) {
    return (
        <section className="cp-fiche cp-fade" style={{ borderColor: "var(--cp-rule)" }}>
            <div className="cp-fiche-b">
                <div>
                    <span className="cp-lab">La question</span>
                    <p className="cp-say">
                        <b>{question.question.text}</b>
                    </p>
                </div>
                <div>
                    <span className="cp-lab">Ce que l&apos;on entend</span>
                    <p className="cp-say">{highlightAnswer(question.audio.text, question.audio.keyPhrase, question.audio.keyWord)}</p>
                </div>
                {question.audio.trap && (
                    <div className="cp-trap">
                        <TriangleAlert size={18} />
                        <span>
                            <b>Le piège :</b> {boldMarkup(question.audio.trap)}
                        </span>
                    </div>
                )}
                {helped && <p className="cp-helped">Vous avez lu le texte : cette question ne compte pas.</p>}
            </div>
            <div className="cp-fiche-f">
                <button className="cp-btn cp-btn-dark" onClick={onNext} autoFocus>
                    {isLast ? "Voir mon résultat" : "Question suivante"} <ArrowRight size={18} />
                </button>
            </div>
        </section>
    );
}

function ImageAnswers({
    question,
    open,
    isFeedback,
    pick,
    selected,
    onSelect,
    onValidate,
    validateLabel,
}: {
    question: Question;
    open: boolean;
    isFeedback: boolean;
    pick: number | null;
    selected: number | null;
    onSelect: (i: number) => void;
    onValidate: () => void;
    validateLabel: string;
}) {
    const pickedOk = pick != null && question.options[pick]?.isCorrect;
    return (
        <section aria-label="Réponses">
            {isFeedback ? (
                <div className={`cp-verdict cp-fade ${pickedOk ? "is-good" : "is-bad"}`}>
                    <span className={`cp-ico ${pickedOk ? "is-good" : "is-bad"}`}>{pickedOk ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</span>
                    {pickedOk ? "Bonne réponse !" : "Ce n'était pas la bonne image"}
                </div>
            ) : (
                <div className="cp-answers-h">
                    <h2>Les trois images</h2>
                    <p>
                        {open ? (
                            <>
                                Touchez une image, puis validez.<span className="cp-kb"> Clavier : 1, 2 ou 3.</span>
                            </>
                        ) : (
                            "Regardez-les pendant la question. Vous pourrez choisir dès le début de l'audio."
                        )}
                    </p>
                </div>
            )}
            <div className="cp-opts">
                {question.options.map((option, i) => {
                    let cls = "";
                    let tag: ReactNode = null;
                    if (isFeedback) {
                        if (option.isCorrect) {
                            cls = "is-ok";
                            tag = (
                                <span className="cp-opt-tag">
                                    <Check size={14} strokeWidth={3} /> Bonne réponse
                                </span>
                            );
                        } else if (pick === i) {
                            cls = "is-ko";
                            tag = (
                                <span className="cp-opt-tag">
                                    <X size={14} strokeWidth={3} /> Votre choix
                                </span>
                            );
                        }
                    }
                    return (
                        <button
                            key={option._key ?? i}
                            className={`cp-opt ${cls}`}
                            disabled={!open || isFeedback}
                            aria-pressed={!isFeedback && selected === i}
                            aria-label={`Image ${"ABC"[i]}`}
                            onClick={() => onSelect(i)}
                        >
                            {option.image && <Image src={urlFor(option.image).width(480).url()} alt="" width={480} height={480} />}
                            <span className="cp-opt-letter">{"ABC"[i]}</span>
                            {tag}
                        </button>
                    );
                })}
            </div>
            {!isFeedback && (
                <div className="cp-validate">
                    <small className="cp-kb">Espace : pause · Entrée : valider</small>
                    <button className="cp-btn cp-btn-dark" onClick={onValidate} disabled={selected == null || !open}>
                        {validateLabel} <ArrowRight size={18} />
                    </button>
                </div>
            )}
        </section>
    );
}

const verdictOf = (score: number) =>
    score >= 1
        ? { cls: "is-good", label: "Juste", icon: <Check size={18} strokeWidth={3} /> }
        : score > 0
          ? { cls: "is-half", label: "À moitié juste", icon: <Minus size={18} strokeWidth={3} /> }
          : { cls: "is-bad", label: "Faux", icon: <X size={18} strokeWidth={3} /> };

function OralVerdict({ question, result }: { question: Question; result: OralResult | null }) {
    if (!result) return null;
    const v = verdictOf(result.score);
    return (
        <section className={`cp-fiche cp-fade ${v.cls}`}>
            <div className="cp-fiche-h">
                <span className="cp-ico">{v.icon}</span>
                {v.label}
            </div>
            <div className="cp-fiche-b">
                <div>
                    <span className="cp-lab">Votre réponse</span>
                    <p className="cp-say">« {result.said} »</p>
                </div>
                {result.feedback && (
                    <div>
                        <span className="cp-lab">Commentaire</span>
                        <p className="cp-say">{result.feedback}</p>
                    </div>
                )}
                {question.b1?.modelAnswer && (
                    <div>
                        <span className="cp-lab">Réponse attendue</span>
                        <p className="cp-say">
                            <b>{question.b1.modelAnswer}</b>
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

// Fin d'un scénario dans l'examen blanc : pas de score ni de correction avant le bilan de l'épreuve.
function ScenarioDone({ isLast, onContinue }: { isLast: boolean; onContinue: () => void }) {
    const [sent, setSent] = useState(false);
    return (
        <div className="cp-done cp-fade">
            <section className="cp-done-card">
                <span className="cp-ico is-good">
                    <Check size={18} strokeWidth={3} />
                </span>
                <h2>Scénario terminé</h2>
                <p>Vos réponses sont gardées. Vous verrez votre score dans le bilan de « Comprendre ».</p>
                <button
                    className="cp-btn cp-btn-dark"
                    disabled={sent}
                    autoFocus
                    onClick={() => {
                        setSent(true);
                        onContinue();
                    }}
                >
                    {isLast ? "Voir le bilan" : "Scénario suivant"} <ArrowRight size={18} />
                </button>
            </section>
        </div>
    );
}

const teacherMessage = (n: number, helpedCount: number) => {
    if (n >= 3) return "Parfait ! Vous avez tout compris. Essayez un examen plus difficile.";
    if (n >= 2) return "Très bien ! Regardez la question manquée : le piège revient souvent à l'examen.";
    if (helpedCount > 0) return "Le texte aide, mais à l'examen vous ne l'aurez pas. Recommencez sans le lire.";
    return "C'est un début. Revoyez vos réponses : réécoutez chaque audio en lisant le texte, puis recommencez.";
};

function Result({
    score,
    oral,
    questions,
    picks,
    oralResults,
    helped,
    openReview,
    listening,
    onToggleReview,
    onListen,
    onRestart,
    onNext,
}: {
    score: number;
    oral: boolean;
    questions: Question[];
    picks: (number | null)[];
    oralResults: (OralResult | null)[];
    helped: boolean[];
    openReview: number | null;
    listening: number | null;
    onToggleReview: (i: number) => void;
    onListen: (i: number) => void;
    onRestart: () => void;
    onNext?: () => void;
}) {
    const nice = String(score).replace(".", ",");
    const helpedCount = helped.filter(Boolean).length;
    return (
        <div className="cp-main cp-fade">
            <div className="cp-col">
                <section className="cp-score">
                    <div>
                        <div className="cp-big">
                            {nice}
                            <small> / 3</small>
                        </div>
                        <div style={{ marginTop: 8 }}>
                            <Stars value={score} />
                        </div>
                    </div>
                    <div style={{ display: "grid", gap: 12 }}>
                        <h1>{score >= 3 ? "Excellent !" : score >= 2 ? "Bien joué !" : "Continuez, ça vient !"}</h1>
                        {helpedCount > 0 && (
                            <p className="cp-helped">
                                {helpedCount === 1 ? "Une question lue avec le texte ne compte pas." : `${helpedCount} questions lues avec le texte ne comptent pas.`}
                            </p>
                        )}
                        <div className="cp-prof">
                            <Image src={TEACHER_AVATAR} alt="" width={68} height={68} />
                            <span>{teacherMessage(score, helpedCount)}</span>
                        </div>
                        <div className="cp-res-actions">
                            <button className="cp-btn cp-btn-dark" onClick={onRestart}>
                                <RotateCcw size={18} /> Recommencer
                            </button>
                            {onNext && (
                                <button className="cp-btn cp-btn-line" onClick={onNext}>
                                    Examen suivant <ArrowRight size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                </section>
                {score >= 3 && <ConfettiFireworks delay={600} zIndex={1100} />}
            </div>
            <div className="cp-col">
                <h2 className="cp-review-h">Revoir mes réponses</h2>
                {questions.map((q, i) => {
                    let v: ReturnType<typeof verdictOf>;
                    let body: ReactNode;
                    if (oral) {
                        const r = oralResults[i];
                        v = verdictOf(r?.score ?? 0);
                        body = (
                            <>
                                <div>
                                    <span className="cp-lab">Votre réponse</span>
                                    <p className="cp-say">{r ? `« ${r.said} »` : "Pas de réponse"}</p>
                                </div>
                                {r?.feedback && (
                                    <div>
                                        <span className="cp-lab">Commentaire</span>
                                        <p className="cp-say">{r.feedback}</p>
                                    </div>
                                )}
                                {q.b1?.modelAnswer && (
                                    <div>
                                        <span className="cp-lab">Réponse attendue</span>
                                        <p className="cp-say">
                                            <b>{q.b1.modelAnswer}</b>
                                        </p>
                                    </div>
                                )}
                            </>
                        );
                    } else {
                        const p = picks[i];
                        const chosen = p != null ? q.options[p] : undefined;
                        const good = q.options.find((o) => o.isCorrect);
                        const ok = !!chosen?.isCorrect;
                        v = verdictOf(ok ? 1 : 0);
                        body = (
                            <div className="cp-pair">
                                {chosen?.image && (
                                    <figure className={ok ? "is-ok" : "is-ko"}>
                                        <Image src={urlFor(chosen.image).width(300).url()} alt="" width={300} height={300} />
                                        <figcaption>{ok ? "Votre choix : juste" : "Votre choix"}</figcaption>
                                    </figure>
                                )}
                                {!ok && good?.image && (
                                    <figure className="is-ok">
                                        <Image src={urlFor(good.image).width(300).url()} alt="" width={300} height={300} />
                                        <figcaption>Bonne réponse</figcaption>
                                    </figure>
                                )}
                            </div>
                        );
                    }
                    const isOpen = openReview === i;
                    return (
                        <section key={i} className={`cp-rv ${isOpen ? "is-open" : ""}`}>
                            <button className="cp-rv-h" onClick={() => onToggleReview(i)} aria-expanded={isOpen}>
                                <span className={`cp-ico ${v.cls}`}>{v.icon}</span>
                                <span className="cp-rv-t">
                                    <b>{q.question.text}</b>
                                    <small>
                                        Question {i + 1} · {v.label}
                                        {helped[i] ? " · avec le texte, non comptée" : ""}
                                    </small>
                                </span>
                                <ChevronDown size={20} className="cp-rv-chev" />
                            </button>
                            {isOpen && (
                                <div className="cp-rv-b">
                                    {body}
                                    <div>
                                        <span className="cp-lab">Ce que l&apos;on entend</span>
                                        <p className="cp-say">{highlightAnswer(q.audio.text, q.audio.keyPhrase, q.audio.keyWord)}</p>
                                    </div>
                                    {q.audio.trap && (
                                        <div className="cp-trap">
                                            <TriangleAlert size={18} />
                                            <span>
                                                <b>Le piège :</b> {boldMarkup(q.audio.trap)}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <button className="cp-chip" onClick={() => onListen(i)} aria-pressed={listening === i}>
                                            {listening === i ? (
                                                <>
                                                    <Square size={14} fill="currentColor" /> Arrêter l&apos;audio
                                                </>
                                            ) : (
                                                <>
                                                    <Play size={16} fill="currentColor" /> Réécouter l&apos;audio
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, RotateCcw, Square, ArrowRight } from "lucide-react";

const MAX_SECONDS = 30;
const RING = 2 * Math.PI * 52;
// Ce que renvoie parfois la transcription quand l'élève n'a rien dit.
const SUSPECT_TERMS = ["para la communauté", "true", "!", "Sous-titrage ST", "Merci."];

type RecState = "idle" | "recording" | "transcribing" | "ready" | "evaluating";

export default function OralAnswer({
    open,
    onBeforeRecord,
    onSubmit,
}: {
    // Le micro s'ouvre une fois l'audio entendu.
    open: boolean;
    // Coupe l'audio en cours avant d'enregistrer.
    onBeforeRecord: () => void;
    // Envoie la réponse ; renvoie un message d'erreur, ou rien si tout s'est bien passé.
    onSubmit: (said: string) => Promise<string | null>;
}) {
    const [state, setState] = useState<RecState>("idle");
    const [left, setLeft] = useState(MAX_SECONDS);
    const [said, setSaid] = useState("");
    const [error, setError] = useState("");
    const recorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const tickRef = useRef<number | null>(null);
    const mountedRef = useRef(true);

    const stopTick = () => {
        if (tickRef.current) window.clearInterval(tickRef.current);
        tickRef.current = null;
    };
    const releaseMic = () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
    };

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            stopTick();
            const rec = recorderRef.current;
            if (rec && rec.state !== "inactive") {
                rec.onstop = null;
                rec.stop();
            }
            releaseMic();
        };
    }, []);

    const beep = (src: string) => {
        const a = new Audio(src);
        a.volume = 0.1;
        a.play().catch(() => undefined);
    };

    const transcribe = async (blob: Blob) => {
        const formData = new FormData();
        formData.append("audio", new File([blob], "audio.webm", { type: blob.type || "audio/webm" }));
        try {
            const res = await fetch("/api/fide-exam-b1/transcribe", { method: "POST", body: formData });
            if (!res.ok) throw new Error("Transcription échouée");
            const data = await res.json();
            const text: string = (data?.transcription ?? "").trim();
            const invalid = !text || SUSPECT_TERMS.some((term) => text.toLowerCase().includes(term.toLowerCase()));
            if (!mountedRef.current) return;
            if (invalid) {
                setError("Je n'ai rien entendu. Vérifiez votre micro et réessayez.");
                setState("idle");
                return;
            }
            setSaid(text);
            setState("ready");
        } catch {
            if (!mountedRef.current) return;
            setError("La transcription a échoué. Réessayez.");
            setState("idle");
        }
    };

    const start = async () => {
        setError("");
        onBeforeRecord();
        let stream: MediaStream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
            setError("Le micro n'est pas autorisé. Autorisez-le dans votre navigateur pour répondre.");
            return;
        }
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
        recorder.onstop = () => {
            releaseMic();
            const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
            setState("transcribing");
            transcribe(blob);
        };
        recorderRef.current = recorder;
        beep("/images/start-recording.mp3");
        recorder.start();
        setLeft(MAX_SECONDS);
        setState("recording");
        stopTick();
        tickRef.current = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    };

    // Arrêt automatique à 0:00.
    useEffect(() => {
        if (state === "recording" && left === 0) stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [left, state]);

    const stop = () => {
        stopTick();
        const rec = recorderRef.current;
        if (rec && rec.state !== "inactive") {
            beep("/images/stop-recording.mp3");
            rec.stop();
        }
    };

    const send = async () => {
        const text = said.trim();
        if (!text) return;
        setError("");
        setState("evaluating");
        const err = await onSubmit(text);
        if (!mountedRef.current) return;
        if (err) {
            setError(err);
            setState("ready");
        }
    };

    if (state === "recording") {
        return (
            <section className="cp-rec is-recording cp-fade" aria-label="Enregistrement">
                <span className="cp-live">Enregistrement</span>
                <button className="cp-mic" onClick={stop} aria-label="Arrêter l'enregistrement">
                    <svg className="cp-ring" viewBox="0 0 114 114" aria-hidden="true">
                        <circle className="cp-ring-bg" cx="57" cy="57" r="52" />
                        <circle className="cp-ring-fg" cx="57" cy="57" r="52" strokeDasharray={RING} strokeDashoffset={RING * (1 - left / MAX_SECONDS)} />
                    </svg>
                    <Square size={30} fill="currentColor" />
                </button>
                <div className="cp-timer" aria-live="off">
                    0:{String(left).padStart(2, "0")}
                </div>
                <p className="cp-sub">Parlez maintenant. Touchez le carré quand vous avez fini. L&apos;enregistrement s&apos;arrête tout seul à 0:00.</p>
            </section>
        );
    }

    if (state === "transcribing" || state === "evaluating") {
        return (
            <section className="cp-rec cp-fade" aria-live="polite">
                <div className="cp-spin" />
                <p className="cp-sub">{state === "transcribing" ? "J'écris ce que vous avez dit…" : "Je corrige votre réponse…"}</p>
            </section>
        );
    }

    if (state === "ready") {
        return (
            <section className="cp-rec cp-fade">
                <h2>Votre réponse</h2>
                <div className="cp-said">
                    <div className="cp-said-lab">
                        <span>Ce que j&apos;ai compris</span>
                        <span>Vous pouvez corriger une erreur de transcription</span>
                    </div>
                    <textarea rows={2} value={said} onChange={(e) => setSaid(e.target.value)} aria-label="Votre réponse" />
                </div>
                {error && <p className="cp-error">{error}</p>}
                <div className="cp-rec-actions">
                    <button
                        className="cp-chip"
                        onClick={() => {
                            setSaid("");
                            setError("");
                            setState("idle");
                        }}
                    >
                        <RotateCcw size={18} /> Réenregistrer
                    </button>
                    <button className="cp-btn cp-btn-dark" onClick={send} disabled={!said.trim()}>
                        Envoyer ma réponse <ArrowRight size={18} />
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="cp-rec">
            <h2>{open ? "À vous de répondre" : "Vous répondrez à l'oral"}</h2>
            <p className="cp-sub">
                {open ? "Touchez le micro et répondez en une ou deux phrases. Vous avez 30 secondes." : "Le micro s'ouvre au début de l'audio. Écoutez bien la question."}
            </p>
            <button className="cp-mic" onClick={start} disabled={!open} aria-label="Commencer l'enregistrement">
                <Mic size={36} />
            </button>
            {error && <p className="cp-error">{error}</p>}
        </section>
    );
}

"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Send } from "lucide-react";
import { useLocale } from "next-intl";
import { sendContactEmail } from "@/app/serverActions/contactActions";
import { FORM_VALUES } from "../copy";

type Messages = {
    subtitle: string;
    objectif: string;
    objectifOptions: string[];
    niveauActuel: string;
    niveauActuelOptions: string[];
    niveauSouhaite: string;
    niveauSouhaiteOptions: string[];
    message: string;
    email: string;
    emailLabel: string;
    button: string;
    success: string;
    error: string;
    sent: string;
    again: string;
    path: string;
};

/** Une rangée de choix : des tuiles pour les niveaux, comme le choix du niveau avant un examen blanc. */
function Choices({ legend, name, values, labels, value, onChange, levels }: { legend: string; name: string; values: readonly string[]; labels: string[]; value: string; onChange: (value: string) => void; levels?: boolean }) {
    return (
        <fieldset className={levels ? "pc-choices is-levels" : "pc-choices"}>
            <legend>{legend}</legend>
            <div>
                {values.map((option, index) => (
                    <label key={option} data-on={value === option ? "" : undefined} data-wide={levels && labels[index].length > 3 ? "" : undefined}>
                        {/* Un second clic retire le choix : aucun de ces champs n'est obligatoire. */}
                        <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} onClick={() => value === option && onChange("")} />
                        {labels[index]}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/**
 * Le formulaire de contact refait en tuiles : objectif, niveau de départ, niveau visé, puis le message.
 * Il envoie les mêmes champs que le formulaire actuel (sendContactEmail).
 */
export function PlanForm({ messages }: { messages: Messages }) {
    const locale = useLocale();
    const [startedAt] = useState(() => Date.now());
    const [objectif, setObjectif] = useState("");
    const [niveauActuel, setNiveauActuel] = useState("");
    const [niveauSouhaite, setNiveauSouhaite] = useState("");
    const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (status === "pending") return;
        const form = new FormData(event.currentTarget);
        setStatus("pending");
        try {
            const response = await sendContactEmail({
                objectif,
                niveauActuel,
                niveauSouhaite,
                message: form.get("message"),
                email: form.get("email"),
                localeLike: locale,
                website: form.get("website"),
                startedAt: String(startedAt),
            });
            setStatus(response.status === "success" ? "success" : "error");
        } catch {
            setStatus("error");
        }
    };

    if (status === "success")
        return (
            <div className="pc-form is-sent" role="status" aria-live="polite">
                <span className="pc-form-done">
                    <Check size={26} aria-hidden />
                </span>
                <h3>{messages.sent}</h3>
                <p>{messages.success}</p>
                <button type="button" className="pc-link" onClick={() => setStatus("idle")}>
                    {messages.again}
                </button>
            </div>
        );

    const known = (level: string) => level && level !== "Je ne sais pas";

    return (
        <form className="pc-form" onSubmit={submit}>
            <h3>{messages.subtitle}</h3>
            <div className="pc-trap" aria-hidden="true">
                <label htmlFor="pc-website">Website</label>
                <input id="pc-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <Choices legend={messages.objectif} name="objectif" values={FORM_VALUES.objectif} labels={messages.objectifOptions} value={objectif} onChange={setObjectif} />
            <div className="pc-levels">
                <Choices legend={messages.niveauActuel} name="niveauActuel" values={FORM_VALUES.niveauActuel} labels={messages.niveauActuelOptions} value={niveauActuel} onChange={setNiveauActuel} levels />
                <Choices legend={messages.niveauSouhaite} name="niveauSouhaite" values={FORM_VALUES.niveauSouhaite} labels={messages.niveauSouhaiteOptions} value={niveauSouhaite} onChange={setNiveauSouhaite} levels />
                {known(niveauActuel) && known(niveauSouhaite) && niveauActuel !== niveauSouhaite ? (
                    <p className="pc-path" aria-live="polite">
                        <b>{niveauActuel}</b>
                        <ArrowRight size={18} aria-hidden />
                        <b>{niveauSouhaite}</b>
                        <span className="pc-sr">{messages.path.replace("{from}", niveauActuel).replace("{to}", niveauSouhaite)}</span>
                    </p>
                ) : null}
            </div>

            <label className="pc-sr" htmlFor="pc-message">
                {messages.message}
            </label>
            <textarea id="pc-message" name="message" placeholder={messages.message} maxLength={5000} rows={3} />

            <div className="pc-send">
                <label className="pc-sr" htmlFor="pc-email">
                    {messages.emailLabel}
                </label>
                <input id="pc-email" name="email" type="email" placeholder={messages.email} autoComplete="email" required />
                <button type="submit" className="pc-btn is-dark" disabled={status === "pending"} aria-busy={status === "pending"}>
                    {messages.button}
                    <Send size={18} aria-hidden />
                </button>
            </div>
            {status === "error" && (
                <p className="pc-form-error" role="alert">
                    {messages.error}
                </p>
            )}
        </form>
    );
}

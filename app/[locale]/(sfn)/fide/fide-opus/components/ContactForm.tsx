"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { sendContactEmail } from "@/app/serverActions/contactActions";
import type { FideCopy } from "../copy";

type Labels = { email: string; send: string; success: string; error: string };

/** Le formulaire du site (mêmes champs, même envoi), écrit comme le début d'un message. */
export function ContactForm({ copy, labels }: { copy: FideCopy["contact"]; labels: Labels }) {
    const locale = useLocale() as "fr" | "en";
    const [startedAt] = useState(() => Date.now());
    const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (status === "pending") return;
        const form = new FormData(event.currentTarget);
        const read = (name: string) => form.get(name) ?? "";
        setStatus("pending");
        try {
            const response = await sendContactEmail({
                objectif: read("objectif"),
                niveauActuel: read("niveauActuel"),
                niveauSouhaite: read("niveauSouhaite"),
                message: read("message"),
                email: form.get("email"),
                localeLike: locale,
                website: form.get("website"),
                startedAt: form.get("startedAt"),
            });
            setStatus(response.status === "success" ? "success" : "error");
        } catch (error) {
            console.error("Envoi du formulaire :", error);
            setStatus("error");
        }
    };
    const blank = (name: string, label: string, options: string[][]) => (
        <label>
            {label}{" "}
            <select name={name} defaultValue="">
                <option value="">{copy.choose}</option>
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
        </label>
    );
    const levels = (list: string[]) => [...list.map((level) => [level, level]), ["Je ne sais pas", copy.unknown]];

    if (status === "success") return <p role="status" className="fo-sheet fo-letter fo-sent">{labels.success}</p>;
    return (
        <form onSubmit={submit} className="fo-sheet fo-letter">
            <input type="hidden" name="startedAt" value={startedAt} suppressHydrationWarning />
            <div className="fo-trap" aria-hidden>
                <label htmlFor="fo-website">Website</label>
                <input id="fo-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="fo-sentence">
                {blank("objectif", copy.s1, copy.goals)}
                {blank("niveauActuel", copy.s2, levels(["A0", "A1", "A2", "B1"]))}
                {blank("niveauSouhaite", copy.s3, levels(["A1", "A2", "B1"]))}
            </div>
            <label className="fo-input">{copy.message}<textarea name="message" rows={3} maxLength={5000} /></label>
            <label className="fo-input">{labels.email}<input type="email" name="email" autoComplete="email" required /></label>
            <button type="submit" className="fo-button is-ink" disabled={status === "pending"}>{status === "pending" ? copy.sending : labels.send}</button>
            {status === "error" ? <p role="alert">{labels.error}</p> : null}
        </form>
    );
}

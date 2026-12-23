"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { sendContactEmail } from "@/app/serverActions/contactActions";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { fill, type PackCopy } from "../copy";
import { Title } from "./ui";

/** Le formulaire du site (mêmes champs, même envoi), avec des boutons à la place des listes. */
export function Contact({ copy, call }: { copy: PackCopy["contact"]; call: PackCopy["call"] }) {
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
    const choices = (name: string, legend: string, options: string[][]) => (
        <fieldset>
            <legend>{legend}</legend>
            {options.map(([value, label]) => (
                <label key={value}>
                    <input type="radio" name={name} value={value} />
                    <span>{label}</span>
                </label>
            ))}
        </fieldset>
    );
    const levels = (list: string[]) => [...list.map((level) => [level, level]), ["Je ne sais pas", copy.unknown]];

    return (
        <section id="contact" className="pfo-section">
            <div className="pfo-wrap pfo-contact">
                <div className="pfo-contact-side">
                    <Title>{copy.title}</Title>
                    <p className="pfo-lead">{copy.lead}</p>
                    <Image src="/images/yoh-coussot-red.png" alt={call.photo} width={320} height={320} sizes="220px" />
                    <p>{fill(copy.or)}</p>
                    <BookFirstMeeting label={call.book} className="pfo-meet" />
                </div>
                <form onSubmit={submit}>
                    <input type="hidden" name="startedAt" value={startedAt} suppressHydrationWarning />
                    <div className="pfo-trap" aria-hidden>
                        <label htmlFor="pfo-website">Website</label>
                        <input id="pfo-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                    </div>
                    {status === "success" ? (
                        <p role="status" className="pfo-sent">
                            {copy.success}
                        </p>
                    ) : (
                        <>
                            {choices("objectif", copy.goal, copy.goals)}
                            {choices("niveauActuel", copy.now, levels(["A0", "A1", "A2", "B1"]))}
                            {choices("niveauSouhaite", copy.target, levels(["A1", "A2", "B1"]))}
                            <label className="pfo-field">
                                {copy.message}
                                <textarea name="message" rows={3} maxLength={5000} />
                            </label>
                            <label className="pfo-field">
                                {copy.email}
                                <input type="email" name="email" autoComplete="email" required />
                            </label>
                            <button type="submit" className="pfo-button is-ink" disabled={status === "pending"}>
                                {status === "pending" ? copy.sending : copy.send}
                            </button>
                            {status === "error" ? <p role="alert">{copy.error}</p> : null}
                        </>
                    )}
                </form>
            </div>
        </section>
    );
}

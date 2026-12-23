"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { sendContactEmail } from "@/app/serverActions/contactActions";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import type { Copy } from "../copy";
import { marked, plain } from "./Pen";

const UNKNOWN = "Je ne sais pas";
/** Fide.ContactForFideCourses, lu sur le serveur : le site n'envoie pas ces textes au navigateur. */
export type ContactTexts = {
    title: string;
    description1: string;
    ContactFideForm: Record<"specificRequestPlaceholder" | "button" | "successMessage" | "errorMessage", string> & {
        objectifOptions: { preparationFide: string; naturalisation: string };
        niveauActuelOptions: { unknown: string };
    };
};

/** Un message à compléter, comme un exercice. Mêmes champs, mêmes valeurs et même envoi que le formulaire du site. */
export function Contact({ copy, texts, book }: { copy: Copy["contact"]; texts: ContactTexts; book: string }) {
    const locale = useLocale() as "fr" | "en";
    const { ContactFideForm: form } = texts;
    const [startedAt] = useState(() => Date.now());
    const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (status === "pending") return;
        const data = new FormData(event.currentTarget);
        const read = (name: string) => data.get(name) ?? "";
        setStatus("pending");
        try {
            const response = await sendContactEmail({
                objectif: read("objectif"),
                niveauActuel: read("niveauActuel"),
                niveauSouhaite: read("niveauSouhaite"),
                message: read("message"),
                email: data.get("email"),
                localeLike: locale,
                website: data.get("website"),
                startedAt: data.get("startedAt"),
            });
            setStatus(response.status === "success" ? "success" : "error");
        } catch (error) {
            console.error("Envoi du formulaire :", error);
            setStatus("error");
        }
    };
    const blank = (name: string, label: string, options: string[][]): ReactNode => (
        <label>
            {label}{" "}
            <select name={name} defaultValue="">
                <option value="">{copy.choose}</option>
                {options.map(([value, text]) => (
                    <option key={value} value={value}>
                        {text}
                    </option>
                ))}
            </select>
        </label>
    );
    const levels = (list: string[]) => [...list.map((level) => [level, level]), [UNKNOWN, form.niveauActuelOptions.unknown.toLowerCase().replace(/^i /, "I ")]];

    return (
        <section id="contact" className="cpo-section cpo-contact">
            <div className="cpo-wrap">
                <div className="cpo-contact-side">
                    <h2>{marked(texts.title)}</h2>
                    <p>{plain(texts.description1.replace("GRATUITEMENT", "gratuitement").replace("FREE", "free"))}</p>
                    <Image src="/images/fide/private-courses-opus/message.webp" alt="" width={760} height={1132} sizes="260px" />
                    <div>
                        <p>{copy.or}</p>
                        <BookFirstMeeting label={book} className="cpo-meet" />
                    </div>
                </div>
                <form onSubmit={submit}>
                    <input type="hidden" name="startedAt" value={startedAt} suppressHydrationWarning />
                    <div className="cpo-trap" aria-hidden>
                        <label htmlFor="cpo-website">Website</label>
                        <input id="cpo-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                    </div>
                    {status === "success" ? (
                        <p role="status" className="cpo-letter">
                            {form.successMessage}
                        </p>
                    ) : (
                        <>
                            <div className="cpo-letter">
                                <p>{copy.hello}</p>
                                {blank("objectif", copy.goal, [
                                    ["Préparation FIDE", form.objectifOptions.preparationFide.toLowerCase()],
                                    ["Naturalisation", form.objectifOptions.naturalisation.toLowerCase()],
                                ])}
                                {blank("niveauActuel", copy.now, levels(["A0", "A1", "A2", "B1"]))}
                                {blank("niveauSouhaite", copy.target, levels(["A1", "A2", "B1"]))}
                                <textarea name="message" rows={2} maxLength={5000} placeholder={form.specificRequestPlaceholder} aria-label={form.specificRequestPlaceholder} />
                                <label>
                                    {copy.reply} <input type="email" name="email" autoComplete="email" placeholder={copy.email} required />
                                </label>
                            </div>
                            <button type="submit" className="cpo-button is-ink" disabled={status === "pending"}>
                                {status === "pending" ? copy.sending : form.button}
                            </button>
                            {status === "error" ? <p role="alert">{form.errorMessage}</p> : null}
                        </>
                    )}
                </form>
            </div>
        </section>
    );
}

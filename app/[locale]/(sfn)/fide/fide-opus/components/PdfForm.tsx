"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { sendContactEmail } from "@/app/serverActions/contactActions";

type Labels = { email: string; send: string; sending: string; success: ReactNode; error: string };

export function PdfForm({ labels }: { labels: Labels }) {
    const locale = useLocale() as "fr" | "en";
    const [startedAt] = useState(() => Date.now());
    const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (status === "pending") return;
        const form = new FormData(event.currentTarget);
        setStatus("pending");
        try {
            const response = await sendContactEmail({ email: form.get("email"), localeLike: locale, website: form.get("website"), startedAt: form.get("startedAt") }, "pdf");
            setStatus(response.status === "success" ? "success" : "error");
        } catch (error) {
            console.error("Envoi du guide PDF :", error);
            setStatus("error");
        }
    };

    if (status === "success") return <p role="status" className="fo-sent">{labels.success}</p>;
    return (
        <form onSubmit={submit} className="fo-pdf-form">
            <input type="hidden" name="startedAt" value={startedAt} suppressHydrationWarning />
            <div className="fo-trap" aria-hidden>
                <label htmlFor="fo-pdf-website">Website</label>
                <input id="fo-pdf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <label htmlFor="fo-pdf-email">{labels.email}</label>
            <input id="fo-pdf-email" type="email" name="email" autoComplete="email" required />
            <button type="submit" className="fo-button is-ink" disabled={status === "pending"}>{status === "pending" ? labels.sending : labels.send}</button>
            {status === "error" ? <p role="alert">{labels.error}</p> : null}
        </form>
    );
}

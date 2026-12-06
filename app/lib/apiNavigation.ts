import { ContactForm } from "@/app/types/sfn/contact";

const NEXTAUTH_URL = process.env.NEXTAUTH_URL;

export const sendContactForm = async (data: ContactForm) =>
    fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
    }).then((res) => {
        if (!res.ok) throw new Error("Failed to send message");
        return res.json();
    });

export const subscribeNewsletter = async (data: { email: string; website?: string; startedAt?: number }) =>
    fetch("/api/subscribers", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
    }).then((res) => {
        //console.log({ res });
        if (!res.ok) throw new Error("Failed to subscribe");
        return res.json();
    });


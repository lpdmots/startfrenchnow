import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";


export const runtime = "nodejs"; // nécessaire pour utiliser fetch avec form-data côté serveur

// Route ouverte aux visiteurs (aperçus gratuits des scénarios) : on limite
// la taille de l'audio et on n'accepte que les appels venant du site lui-même,
// pour éviter qu'elle serve de relais Whisper gratuit.
const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // environ 4 à 8 minutes en webm/opus

function isSameOriginRequest(req: NextRequest) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (!origin || !host) return false;
    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}

export async function POST(req: NextRequest) {
    try {
        if (!isSameOriginRequest(req)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const contentLength = Number(req.headers.get("content-length") || 0);
        if (contentLength > MAX_AUDIO_BYTES + 64 * 1024) {
            return NextResponse.json({ error: "Fichier trop volumineux" }, { status: 413 });
        }

        const formData = await req.formData();
        const file = formData.get("audio");

        if (!file || typeof file === "string") {
            return NextResponse.json({ error: "Aucun fichier reçu" }, { status: 400 });
        }
        if (file.size > MAX_AUDIO_BYTES) {
            return NextResponse.json({ error: "Fichier trop volumineux" }, { status: 413 });
        }
        if (file.type && !file.type.startsWith("audio/")) {
            return NextResponse.json({ error: "Format non pris en charge" }, { status: 415 });
        }

        // Convertir File en ReadableStream pour Whisper
        const bytes = new Uint8Array(await file.arrayBuffer());
        const form = new FormData();
        form.append("file", new Blob([bytes]), "audio.webm");
        form.append("model", "whisper-1");
        form.append("language", "fr"); // optionnel si tu veux forcer le français
        form.append("response_format", "json");

        const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
            },
            body: form,
        });

        if (!response.ok) {
            console.error("Transcription OpenAI échouée :", response.status, await response.text());
            return NextResponse.json({ error: "Transcription échouée" }, { status: 502 });
        }

        const result = await response.json();
        return NextResponse.json({ transcription: result.text });
    } catch (error) {
        console.error("Erreur lors de la transcription :", error);
        return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
    }
}

import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import clientOpenai from "@/app/lib/openAi.client";

/**
 * Appels IA « texte » du site : Claude d'abord, GPT en secours.
 * (La transcription audio et la conversation vocale restent chez OpenAI, ailleurs.)
 *
 * Chaque usage a son réglage, modifiable sans toucher au code via les variables d'environnement.
 */

type Effort = "low" | "medium" | "high";

type AiTextUsage = {
    claudeModel: string;
    effort: Effort;
    openAiFallbackModels: string[];
    timeoutMs: number;
};

const env = (name: string) => String(process.env[name] || "").trim();

export const AI_TEXT_USAGES = {
    /** Corrections et feedbacks des examens blancs (Parler, Lire/Écrire). L'élève attend un peu : on vise la qualité. */
    mockExamCorrection: {
        claudeModel: env("CLAUDE_MODEL_MOCK_EXAM") || "claude-opus-5-5",
        effort: (env("CLAUDE_EFFORT_MOCK_EXAM") as Effort) || "medium",
        openAiFallbackModels: [env("OPENAI_CORRECTION_MODEL_MOCK_EXAM") || env("OPENAI_CORRECTION_MODEL") || "gpt-6.1-terra", env("OPENAI_CORRECTION_FALLBACK_MODEL") || "gpt-5.4-mini"],
        timeoutMs: Number(env("CLAUDE_TIMEOUT_MS_MOCK_EXAM") || 90000),
    },
    /** Note d'une réponse B1 « Comprendre » : l'élève attend le résultat tout de suite, on vise la rapidité. */
    b1AnswerScoring: {
        claudeModel: env("CLAUDE_MODEL_B1_SCORING") || "claude-sonnet-5-5",
        effort: (env("CLAUDE_EFFORT_B1_SCORING") as Effort) || "low",
        openAiFallbackModels: ["gpt-6.1-terra"],
        timeoutMs: 45000,
    },
    /** Création de questions de vocabulaire (outil interne). */
    vocabularyQuestions: {
        claudeModel: env("CLAUDE_MODEL_VOCABULARY") || "claude-opus-5-5",
        effort: "medium",
        openAiFallbackModels: ["gpt-6.1-terra"],
        timeoutMs: 180000,
    },
} satisfies Record<string, AiTextUsage>;

export type AiTextUsageName = keyof typeof AI_TEXT_USAGES;

let anthropicClient: Anthropic | null = null;
const getAnthropic = () => {
    if (!process.env.ANTHROPIC_API_KEY) return null;
    if (!anthropicClient) anthropicClient = new Anthropic({ maxRetries: 1 });
    return anthropicClient;
};

const askClaude = async (usage: AiTextUsage, prompt: string, system?: string) => {
    const client = getAnthropic();
    if (!client) throw new Error("ANTHROPIC_API_KEY absente");

    const response = await client.beta.messages.create(
        {
            model: usage.claudeModel,
            max_tokens: 16000,
            ...(system ? { system } : {}),
            messages: [{ role: "user", content: prompt }],
            output_config: { effort: usage.effort },
            // Si un filtre de sécurité refuse la demande, Anthropic la relance sur un autre modèle Claude.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
        },
        { timeout: usage.timeoutMs },
    );

    if (response.stop_reason === "refusal") throw new Error(`Claude a refusé (${response.stop_details?.category ?? "sans catégorie"})`);
    if (response.stop_reason === "max_tokens") throw new Error("Réponse Claude coupée (max_tokens)");

    return response.content
        .map((block) => (block.type === "text" ? block.text : ""))
        .join("")
        .trim();
};

const askOpenAi = async (model: string, usage: AiTextUsage, prompt: string, system?: string) => {
    const completion = await clientOpenai.chat.completions.create(
        {
            model,
            messages: [...(system ? [{ role: "system" as const, content: system }] : []), { role: "user" as const, content: prompt }],
        },
        { timeout: usage.timeoutMs },
    );
    return String(completion.choices?.[0]?.message?.content || "").trim();
};

/**
 * Envoie un prompt et renvoie le texte de la réponse ("" si tous les modèles ont échoué).
 * Ordre : Claude, puis les modèles GPT de secours.
 */
export async function generateAiText(usageName: AiTextUsageName, prompt: string, options?: { system?: string; logContext?: Record<string, unknown> }): Promise<string> {
    const usage: AiTextUsage = AI_TEXT_USAGES[usageName];
    const attempts: Array<{ label: string; run: () => Promise<string> }> = [
        { label: usage.claudeModel, run: () => askClaude(usage, prompt, options?.system) },
        ...Array.from(new Set(usage.openAiFallbackModels.filter(Boolean))).map((model) => ({
            label: model,
            run: () => askOpenAi(model, usage, prompt, options?.system),
        })),
    ];

    for (const attempt of attempts) {
        try {
            const text = await attempt.run();
            if (text) return text;
            console.error("Réponse IA vide", { usage: usageName, model: attempt.label, ...options?.logContext });
        } catch (error) {
            console.error("Appel IA échoué", { usage: usageName, model: attempt.label, ...options?.logContext, error });
        }
    }
    return "";
}

"use server";

import { activateAccountByToken, createAutoLoginToken } from "@/app/lib/accountActivation";

export type ActivateAccountResponse =
    | { status: "activated"; loginToken: string | null; purchasePath: string | null }
    | { status: "no-user" | "already-active" | "expired" | "error" };

/** Appelée par la page d'activation, dans le navigateur du client (pas à l'ouverture du lien). */
export async function activateAccount(token: string, locale: string): Promise<ActivateAccountResponse> {
    try {
        const result = await activateAccountByToken(token, locale);
        if (result.status !== "activated") return { status: result.status };

        let loginToken: string | null = null;
        try {
            loginToken = await createAutoLoginToken(result.userId);
        } catch (e) {
            // Le compte est activé : sans jeton, le client se connectera simplement à la main
            console.error("createAutoLoginToken failed:", e);
        }
        return { status: "activated", loginToken, purchasePath: result.purchasePath };
    } catch (e) {
        console.error("activateAccount failed:", e);
        return { status: "error" };
    }
}

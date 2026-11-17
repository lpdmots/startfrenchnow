import "server-only";

import { randomBytes } from "crypto";
import { SanityServerClient as client } from "@/app/lib/sanity.clientServerDev";
import { UserProps } from "@/app/types/sfn/auth";
import { getActivateToken } from "@/app/lib/utils";
import { getTokenExpiration } from "@/app/lib/constantes";
import { sendActivationEmail, sendWelcomeEmail } from "@/app/serverActions/authActions";
import { claimPendingPurchases } from "@/app/lib/claimPendingPurchases";
import { resolvePurchaseDashboardBasePath } from "@/app/lib/purchaseMessages";
import { activationMailMessagesByLocale, buildWelcomeSystemNotification, resolveAuthLocale, welcomeMailMessagesByLocale } from "@/app/lib/authMailMessages";
import { appendSystemNotification } from "@/app/lib/systemNotifications";

/**
 * Activation du compte depuis le lien reçu par e-mail, puis connexion automatique.
 *
 * L'activation n'est plus faite à l'ouverture du lien (GET) : les antivirus de messagerie
 * ouvrent les liens avant le client. Elle est faite par la page /auth/activate/[token],
 * dans le navigateur, qui reçoit ensuite un jeton de connexion à usage unique.
 */

export type ActivationResult =
    | { status: "activated"; userId: string; purchasePath: string | null }
    | { status: "no-user" | "already-active" | "expired" };

const ACTIVATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const AUTO_LOGIN_TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const AUTO_LOGIN_TTL_MS = 10 * 60 * 1000;

export async function activateAccountByToken(token: unknown, localeLike?: string | null): Promise<ActivationResult> {
    const locale = resolveAuthLocale(localeLike);
    if (typeof token !== "string" || !ACTIVATION_TOKEN_PATTERN.test(token)) return { status: "no-user" };

    const user = (await (client as any).fetch('*[_type == "user" && activateToken == $token][0]', { token })) as UserProps | null;
    if (!user) return { status: "no-user" };
    if (user.isActive) return { status: "already-active" };

    if (user.tokenExpiration < new Date().toISOString()) {
        const updatedUser = await client.patch(user._id).set({ activateToken: getActivateToken(), tokenExpiration: getTokenExpiration() }).commit();
        await sendActivationEmail(updatedUser, activationMailMessagesByLocale[locale]);
        return { status: "expired" };
    }

    await client.patch(user._id).set({ isActive: true }).commit();

    // Achat fait avant l'inscription : il est rattaché maintenant, et on indiquera son dashboard
    let purchasePath: string | null = null;
    try {
        const claim = await claimPendingPurchases({ email: user.email, userId: user._id });
        if (claim?.claimed) purchasePath = resolvePurchaseDashboardBasePath(claim.latestReferenceKey);
    } catch (e) {
        console.error("claimPendingPurchases (activate) failed:", e);
    }

    try {
        await sendWelcomeEmail(user, welcomeMailMessagesByLocale[locale]);
    } catch (e) {
        console.error("sendWelcomeEmail (activate) failed:", e);
    }
    try {
        await appendSystemNotification(user._id, buildWelcomeSystemNotification(locale, user.name));
    } catch (e) {
        console.error("appendSystemNotification (activate) failed:", e);
    }

    return { status: "activated", userId: user._id, purchasePath };
}

/** Jeton de connexion à usage unique, valable 10 minutes, remis juste après l'activation. */
export async function createAutoLoginToken(userId: string): Promise<string> {
    const autoLoginToken = randomBytes(32).toString("hex");
    await client
        .patch(userId)
        .set({ autoLoginToken, autoLoginTokenExpiration: new Date(Date.now() + AUTO_LOGIN_TTL_MS).toISOString() })
        .commit();
    return autoLoginToken;
}

/**
 * Consomme le jeton de connexion : renvoie l'utilisateur s'il est valable, puis l'efface.
 * La modification est conditionnée à la révision lue, pour qu'un même jeton ne serve qu'une fois.
 */
export async function consumeAutoLoginToken(token: unknown) {
    if (typeof token !== "string" || !AUTO_LOGIN_TOKEN_PATTERN.test(token)) return null;

    const user = (await (client as any).fetch('*[_type == "user" && autoLoginToken == $token][0]', { token })) as
        | (UserProps & { _rev: string; autoLoginTokenExpiration?: string })
        | null;
    if (!user?._id || user.isActive !== true) return null;

    const isExpired = !user.autoLoginTokenExpiration || Date.parse(user.autoLoginTokenExpiration) < Date.now();
    try {
        await client.patch(user._id).ifRevisionId(user._rev).unset(["autoLoginToken", "autoLoginTokenExpiration"]).commit();
    } catch {
        // Déjà utilisé entre-temps
        return null;
    }
    if (isExpired) return null;

    return user;
}

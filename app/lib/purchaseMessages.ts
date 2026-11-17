import { resolveAuthLocale, type AuthLocale, type SystemNotificationMessage } from "@/app/lib/authMailMessages";
import { COURSES_PACKAGES_KEYS } from "@/app/lib/constantes";

type PurchaseMailMessage = {
    subject: string;
    bodyHtml: string;
};

type BuildPurchaseMessageParams = {
    localeLike?: string | null;
    userName?: string | null;
    referenceKey?: string | null;
    productLabel?: string | null;
    dashboardPath?: string | null;
};

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "https://startfrenchnow.ch").replace(/\/$/, "");

function getFirstName(nameLike?: string | null, locale: AuthLocale = "fr"): string {
    const name = (nameLike || "").trim();
    if (!name) return locale === "fr" ? "vous" : "there";
    return name.split(/\s+/)[0];
}

function escapeHtml(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatReferenceKey(referenceKey: string): string {
    return referenceKey
        .replace(/_/g, " ")
        .trim()
        .replace(/\s+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

function isCoursesDashboard(referenceKey?: string | null): boolean {
    return !!referenceKey && (COURSES_PACKAGES_KEYS as readonly string[]).includes(referenceKey as (typeof COURSES_PACKAGES_KEYS)[number]);
}

/** Chemin (sans préfixe de langue) du dashboard où l'achat est accessible. */
export function resolvePurchaseDashboardBasePath(referenceKey?: string | null): string {
    return isCoursesDashboard(referenceKey) ? "/courses/dashboard" : "/fide/dashboard";
}

function localizePath(locale: AuthLocale, path: string): string {
    return locale === "fr" ? `/fr${path}` : path;
}

function resolveDashboardPath(locale: AuthLocale, referenceKey?: string | null, explicitPath?: string | null): string {
    if (explicitPath?.trim()) return explicitPath.trim();
    return localizePath(locale, resolvePurchaseDashboardBasePath(referenceKey));
}

function toAbsoluteUrl(pathOrUrl: string): string {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
    return `${BASE_URL}${normalizedPath}`;
}

function resolveProductLabel(locale: AuthLocale, referenceKey?: string | null, productLabel?: string | null): string {
    if (productLabel?.trim()) return productLabel.trim();
    if (referenceKey?.trim()) return formatReferenceKey(referenceKey);
    return locale === "fr" ? "votre achat" : "your purchase";
}

function resolveDashboardLabel(locale: AuthLocale, referenceKey?: string | null): string {
    if (locale === "en") {
        return isCoursesDashboard(referenceKey) ? "French dashboard" : "FIDE dashboard";
    }
    return isCoursesDashboard(referenceKey) ? "dashboard FR" : "dashboard FIDE";
}

function resolveMenuName(locale: AuthLocale): string {
    return locale === "en" ? "Profile button" : "bouton Profil";
}

export function buildPurchaseMailMessage(params: BuildPurchaseMessageParams = {}): PurchaseMailMessage {
    const locale = resolveAuthLocale(params.localeLike);
    const firstName = getFirstName(params.userName, locale);
    const productLabel = resolveProductLabel(locale, params.referenceKey, params.productLabel);
    const safeProductLabel = escapeHtml(productLabel);
    const dashboardLabel = resolveDashboardLabel(locale, params.referenceKey);
    const menuName = resolveMenuName(locale);
    const dashboardPath = resolveDashboardPath(locale, params.referenceKey, params.dashboardPath);
    const dashboardUrl = toAbsoluteUrl(dashboardPath);

    if (locale === "en") {
        return {
            subject: `Start French Now: thank you for your purchase (${productLabel})`,
            bodyHtml: `<p>Hi ${firstName},</p><p>Thank you for your purchase: <strong>${safeProductLabel}</strong>.</p><p>Your access is now active. You can start here:</p><p><a href="${dashboardUrl}">${dashboardLabel}</a></p><p>If you have any question, you can contact us directly via the dedicated message area at the bottom of your dashboard, available in the "${menuName}" menu.</p><p>See you soon,<br/>Yohann Coussot</p>`,
        };
    }

    return {
        subject: `Start French Now : merci pour votre achat (${productLabel})`,
        bodyHtml: `<p>Bonjour ${firstName},</p><p>Merci pour votre achat : <strong>${safeProductLabel}</strong>.</p><p>Votre accès est maintenant actif. Vous pouvez commencer ici :</p><p><a href="${dashboardUrl}">${dashboardLabel}</a></p><p>Si vous avez une question, vous pouvez nous écrire directement via l’espace de messagerie dédié en bas du dashboard, disponible dans le menu "${menuName}".</p><p>À bientôt,<br/>Yohann Coussot</p>`,
    };
}

export function buildPurchaseSystemNotification(params: BuildPurchaseMessageParams = {}): SystemNotificationMessage {
    const locale = resolveAuthLocale(params.localeLike);
    const firstName = getFirstName(params.userName, locale);
    const productLabel = resolveProductLabel(locale, params.referenceKey, params.productLabel);
    const dashboardLabel = resolveDashboardLabel(locale, params.referenceKey);
    const dashboardPath = resolveDashboardPath(locale, params.referenceKey, params.dashboardPath);

    if (locale === "en") {
        return {
            title: "Purchase confirmed",
            body: `Hi ${firstName}, thank you for your purchase (${productLabel}). You can access it from your ${dashboardLabel}. You can also use the dedicated message area at the bottom of your dashboard.`,
            link: dashboardPath,
        };
    }

    return {
        title: "Achat confirmé",
        body: `Bonjour ${firstName}, merci pour votre achat (${productLabel}). Vous pouvez y accéder depuis votre ${dashboardLabel}. Vous pouvez aussi utiliser l'espace de messagerie dédié en bas du dashboard.`,
        link: dashboardPath,
    };
}

type GuestPurchaseMailParams = {
    localeLike?: string | null;
    email: string;
    stripePaymentId: string;
    referenceKey?: string | null;
    productLabel?: string | null;
    kind: "initial" | "reminder";
} & (
    | { accountStatus: "none" }
    /** Compte créé mais jamais activé : on envoie directement le lien d'activation. */
    | { accountStatus: "inactive"; activateToken: string }
);

function buttonHtml(href: string, label: string): string {
    return `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:10px">${label}</a></p>`;
}

/**
 * E-mail court envoyé à un acheteur sans compte actif, selon l'état du compte à l'adresse de paiement :
 * - aucun compte : lien vers l'inscription (adresse préremplie via l'identifiant du paiement, pas l'e-mail) ;
 * - compte non activé : lien d'activation, qui rattache l'achat.
 * (Compte actif : l'achat est rattaché tout de suite et c'est l'e-mail de confirmation classique qui part.)
 */
export function buildGuestPurchaseMailMessage(params: GuestPurchaseMailParams): PurchaseMailMessage {
    const locale = resolveAuthLocale(params.localeLike);
    const productLabel = resolveProductLabel(locale, params.referenceKey, params.productLabel);
    const safeProductLabel = escapeHtml(productLabel);
    const safeEmail = escapeHtml(params.email);
    const isReminder = params.kind === "reminder";
    const isInactive = params.accountStatus === "inactive";

    const actionUrl = isInactive
        ? toAbsoluteUrl(`/api/activate/${encodeURIComponent(params.activateToken)}/${locale}`)
        : toAbsoluteUrl(
              `${localizePath(locale, "/auth/signUp")}?${new URLSearchParams({
                  purchase: params.stripePaymentId,
                  callbackUrl: resolvePurchaseDashboardBasePath(params.referenceKey),
              }).toString()}`,
          );

    if (locale === "en") {
        const intro = isReminder ? `<p>Your purchase <strong>${safeProductLabel}</strong> is still waiting for you.</p>` : `<p>Thank you for your purchase: <strong>${safeProductLabel}</strong>.</p>`;
        const instruction = isInactive
            ? `<p>You already have an account with this address (${safeEmail}), but it is not activated yet. Activate it to access your purchase:</p>`
            : `<p>To access it, create your account with this email address (${safeEmail}). Your purchase will be added automatically.</p>`;
        // Le client a pu créer son compte juste après le paiement, avant de lire cet e-mail
        const alreadyDone = isInactive ? "" : `<p style="font-size:14px;color:#666">Already created your account? Just activate it with the link you received by email, or log in: your purchase will be added automatically.</p>`;
        return {
            subject: isInactive ? `${productLabel}: activate your account to access it` : `${productLabel}: create your account to access it`,
            bodyHtml: `<p>Hi,</p>${intro}${instruction}${buttonHtml(actionUrl, isInactive ? "Activate my account" : "Create my account")}${alreadyDone}<p>See you soon,<br/>Yohann Coussot</p>`,
        };
    }

    const intro = isReminder ? `<p>Votre achat <strong>${safeProductLabel}</strong> vous attend toujours.</p>` : `<p>Merci pour votre achat : <strong>${safeProductLabel}</strong>.</p>`;
    const instruction = isInactive
        ? `<p>Vous avez déjà un compte avec cette adresse (${safeEmail}), mais il n'est pas encore activé. Activez-le pour accéder à votre achat :</p>`
        : `<p>Pour y accéder, créez votre compte avec cette adresse e-mail (${safeEmail}). Votre achat y sera ajouté automatiquement.</p>`;
    // Le client a pu créer son compte juste après le paiement, avant de lire cet e-mail
    const alreadyDone = isInactive ? "" : `<p style="font-size:14px;color:#666">Vous avez déjà créé votre compte ? Activez-le simplement avec le lien reçu par e-mail, ou connectez-vous : votre achat y sera ajouté automatiquement.</p>`;
    return {
        subject: isInactive ? `${productLabel} : activez votre compte pour y accéder` : `${productLabel} : créez votre compte pour y accéder`,
        bodyHtml: `<p>Bonjour,</p>${intro}${instruction}${buttonHtml(actionUrl, isInactive ? "Activer mon compte" : "Créer mon compte")}${alreadyDone}<p>À bientôt,<br/>Yohann Coussot</p>`,
    };
}

import { getTranslations } from "next-intl/server";
import { normalizeLocale } from "@/i18n";
import { AccountActivation } from "@/app/components/auth/AccountActivation";

export const metadata = {
    robots: { index: false, follow: false },
};

export default async function ActivatePage(props: { params: Promise<{ locale: string; token: string }> }) {
    const { locale, token } = await props.params;
    const t = await getTranslations("Auth.Activated");

    return (
        <AccountActivation
            token={decodeURIComponent(token)}
            locale={normalizeLocale(locale)}
            messages={{ activating: t("activating"), activationFailed: t("activationFailed"), btnLogin: t("btnLogin") }}
        />
    );
}

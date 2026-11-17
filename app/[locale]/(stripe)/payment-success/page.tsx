import { NotebookPen } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { FaHome } from "react-icons/fa";
import { getServerSession } from "next-auth";
import { useTranslations } from "next-intl";
import { authOptions } from "@/app/lib/authOptions";
import { Locale, normalizeLocale } from "@/i18n";
import { intelRich } from "@/app/lib/intelRich";
import { claimPendingPurchases } from "@/app/lib/claimPendingPurchases";
import PurchaseDataLayerPush from "@/app/components/stripe/PurchaseDataLayerPush";
import { getGuestPurchaseContext, type GuestPurchaseContext } from "@/app/lib/guestPurchase";

export const metadata = {
    robots: { index: false, follow: false },
};

type PaymentSuccessProps = {
    searchParams: Promise<{
        amount?: string;
        currency?: string;
        slug?: string;
        productSlug?: string;
        productName?: string;
        quantity?: string;
        payment_intent?: string;
    }>;
    params: Promise<{ locale: string }>;
};
type PaymentSuccessSearchParams = Awaited<PaymentSuccessProps["searchParams"]>;

function normalizeLocalizedPath(pathLike?: string): string {
    const raw = (pathLike || "").trim();
    if (!raw) return "/";
    if (/^https?:\/\//i.test(raw)) return "/";

    let path = raw;
    try {
        path = decodeURIComponent(raw);
    } catch {
        path = raw;
    }

    if (!path.startsWith("/")) path = `/${path}`;
    path = path.replace(/^\/(fr|en)(?=\/|$)/, "");
    return path || "/";
}

export default async function PaymentSuccess(props: PaymentSuccessProps) {
    const searchParams = await props.searchParams;
    const params = await props.params;
    const locale = normalizeLocale(params.locale);

    const session = await getServerSession(authOptions);
    if (session?.user?.email && session?.user?._id) {
        try {
            await claimPendingPurchases({
                email: session.user.email,
                userId: session.user._id,
            });
        } catch (error) {
            console.error("claimPendingPurchases (payment-success) failed:", error);
        }
    }

    // Acheteur non connecté : on retrouve l'adresse de paiement pour lui dire exactement quoi faire
    const guestContext = session?.user?.email ? null : await getGuestPurchaseContext(searchParams.payment_intent);

    return <PaymentSuccessNoAsync searchParams={searchParams} session={session} locale={locale} guestContext={guestContext} />;
}

const PaymentSuccessNoAsync = ({
    searchParams,
    session,
    locale,
    guestContext,
}: {
    searchParams: PaymentSuccessSearchParams;
    session: any;
    locale: Locale;
    guestContext: GuestPurchaseContext | null;
}) => {
    const { amount = "", currency = "", slug = "", productSlug = "", productName = "", quantity = "", payment_intent = "" } = searchParams;
    const t = useTranslations("Checkout.PaymentSuccess");
    const hasSlug = slug.trim().length > 0;
    const normalizedSlug = normalizeLocalizedPath(slug);
    const parsedAmount = Number(String(amount).replace(",", "."));
    const conversionValue = Number.isFinite(parsedAmount) ? parsedAmount : undefined;
    const parsedQuantity = Number.parseInt(String(quantity || "1"), 10);
    const itemQuantity = Number.isFinite(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : 1;

    const isLoggedIn = !!session?.user?.email;

    // Après connexion / inscription : retour vers le dashboard de l'achat (ou la page d'origine à défaut)
    const guestCallbackUrl = guestContext?.dashboardPath || normalizedSlug || "/";
    const signInHref = `/auth/signIn?${new URLSearchParams({ callbackUrl: guestCallbackUrl }).toString()}`;
    const signUpHref = `/auth/signUp?${new URLSearchParams({
        ...(guestContext && payment_intent ? { purchase: payment_intent } : {}),
        callbackUrl: guestCallbackUrl,
    }).toString()}`;
    const guestEmail = guestContext?.email;
    const hasActiveAccount = guestContext?.accountStatus === "active";
    // Compte créé mais jamais activé : le lien d'activation part par e-mail, rien d'autre à faire ici
    const hasInactiveAccount = guestContext?.accountStatus === "inactive";
    const rich = intelRich();

    return (
        <main className="min-h-screen p-2 flex items-center justify-center">
            <PurchaseDataLayerPush
                transactionId={payment_intent}
                value={conversionValue}
                currency={currency}
                productSlug={productSlug}
                productName={productName}
                quantity={itemQuantity}
            />
            <div className="max-w-6xl flex flex-col card p-4 lg:p-8 justify-center items-center gap-4">
                <h1 className="text-4xl font-extrabold mb-0 heading-span-secondary-4">{t("thankYou")}</h1>
                <h2 className="text-2xl mb-0">{t("successMessage")}</h2>

                {(amount || currency) && (
                    <div className="text-4xl font-bold text-secondary-2">
                        {amount} {currency}
                    </div>
                )}

                <Image
                    src="/images/teacher-inversed-activated.png"
                    alt={t("successImageAlt")}
                    height={200}
                    width={200}
                    className="contain rounded-xl"
                    style={{ border: "2px solid var(--neutral-800)" }}
                />

                {isLoggedIn && (
                    <div className="flex gap-2 justify-center flex-wrap">
                        <Link href="/" className="btn btn-secondary flex items-center justify-center">
                            <FaHome className="mr-2 text-xl" /> {t("goHome")}
                        </Link>
                        {hasSlug && (
                            <Link href={normalizedSlug} className="btn btn-primary flex items-center justify-center">
                                <NotebookPen className="mr-2 text-xl" />
                                {t("bookLesson")}
                            </Link>
                        )}
                    </div>
                )}

                {/* Pas connecté : l'achat ne sera attribué qu'à un compte avec l'adresse de paiement */}
                {!isLoggedIn && (
                    <div className="w-full max-w-xl flex flex-col items-center gap-4">
                        <p className="text-lg text-center mb-0">
                            {hasActiveAccount
                                ? t.rich("guestLogin", { ...rich, email: guestEmail || "" })
                                : hasInactiveAccount
                                  ? t.rich("guestActivate", { ...rich, email: guestEmail || "" })
                                  : guestEmail
                                    ? t.rich("guestCreate", { ...rich, email: guestEmail })
                                    : t.rich("guestCreateNoEmail", rich)}
                        </p>
                        {!hasInactiveAccount && (
                            <Link href={hasActiveAccount ? signInHref : signUpHref} className="btn btn-primary flex items-center justify-center">
                                <NotebookPen className="mr-2 text-xl" />
                                {hasActiveAccount ? t("guestCta") : t("guestCreateCta")}
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
};


import { Link } from "@/i18n/navigation";
import { IoArrowBackOutline } from "react-icons/io5";
import { IoMdLock } from "react-icons/io";
import { ContinueWithGoogle } from "@/app/components/auth/ContinueWithGoogle";
import { SignUpForm } from "@/app/components/auth/SignUpForm";
import { useTranslations } from "next-intl";
import { intelRich } from "@/app/lib/intelRich";
import { getGuestPurchaseContext } from "@/app/lib/guestPurchase";

export const metadata = {
    robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ locale: "fr" | "en" }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Inscription après un achat sans compte (?purchase=pi_…) : on préremplit l'adresse de paiement
const SignUp = async (props: Props) => {
    const [params, searchParams] = await Promise.all([props.params, props.searchParams]);
    const purchaseContext = await getGuestPurchaseContext(searchParams?.purchase);
    const rawCallbackUrl = typeof searchParams?.callbackUrl === "string" ? searchParams.callbackUrl : "";
    const callbackUrl = rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//") ? rawCallbackUrl : "";

    return (
        <SignUpContent
            locale={params.locale}
            purchaseEmail={purchaseContext?.email}
            purchaseAccountActive={purchaseContext?.accountStatus === "active"}
            callbackUrl={callbackUrl}
        />
    );
};

const SignUpContent = ({
    locale,
    purchaseEmail,
    purchaseAccountActive,
    callbackUrl,
}: {
    locale: "fr" | "en";
    purchaseEmail?: string;
    purchaseAccountActive: boolean;
    callbackUrl: string;
}) => {
    const t = useTranslations("Auth.SignUp");
    const tGoogle = useTranslations("Auth.ContinueWithGoogle");
    const tForm = useTranslations("Auth.SignUpForm");
    const tEmail = useTranslations("Auth.Email.activationEmail");

    const messagesForm = {
        enterYourEmail: tForm("enterYourEmail"),
        enterYourUsername: tForm("enterYourUsername"),
        password: tForm("password"),
        confirm: tForm("confirm"),
        subscribeNewsletter: tForm("subscribeNewsletter"),
        createAccount: tForm("createAccount"),
        successMessage: tForm("successMessage"),
        errorMessages: {
            fillAllFields: tForm("errorMessages.fillAllField"),
            emailExist: tForm("errorMessages.emailexist"),
            notActivated: tForm("errorMessages.notActivated"),
            emailInvalid: tForm("errorMessages.emailInvalid"),
            passwordMismatch: tForm("errorMessages.passwordMismatch"),
            passwordNotConform: tForm("errorMessages.passwordNotConform"),
            error500: tForm("errorMessages.error500"),
        },
        mailMessages: {
            subject: tEmail.raw("subject"),
            body: tEmail.raw("body"),
        },
        purchaseEmailHint: t("purchaseEmailHint"),
        locale,
    };
    const signInHref = callbackUrl ? `/auth/signIn?${new URLSearchParams({ callbackUrl }).toString()}` : "/auth/signIn";

    const divider = (
        <div className="grid grid-cols-9 w-full my-2">
            <div className="flex items-center col-span-4">
                <div style={{ width: "100%", border: `1px solid ${"var(--neutral-500)"}` }}></div>
            </div>
            <div className="flex items-center">
                <p className="bs flex justify-center mb-0 w-full" style={{ color: "var(--neutral-500)" }}>
                    {t("or")}
                </p>
            </div>
            <div className="flex items-center col-span-4">
                <div style={{ width: "100%", border: `1px solid ${"var(--neutral-500)"}` }}></div>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen w-full items-center justify-center px-4">
            <div className="flex flex-col p-2 sm:p-4 w-full" style={{ maxWidth: 550 }}>
                <div data-w-id="2078a685-0c58-ebe5-b8d7-ebd2a748e8ad" className="card shadow-[none] [transition:none_0ms_ease] hover:[transform:none] w-full">
                    <div className="flex max-h-none w-full flex-col items-center px-6 py-8 text-center sm:px-8 sm:py-10">
                        <div className="mb-6">
                            <div className="image-wrapper rigth-shadow-circle password-page-icon flex justify-center items-center" style={{ height: 75, width: 75 }}>
                                <IoMdLock style={{ height: 50, width: 50, color: "var(--neutral-800)" }} />
                            </div>
                        </div>
                        <h1 className="display-2 mg-bottom-12px mb-4">{t.rich("signUp", intelRich())}</h1>
                        <div className="w-full max-w-[430px]">
                            {purchaseEmail && purchaseAccountActive ? (
                                <div className="flex flex-col gap-4">
                                    <div className="info-register-message password w-password-page w-form-fail !mx-0 !mt-0">
                                        <div>{t.rich("purchaseAccountExists", { ...intelRich(), email: purchaseEmail })}</div>
                                    </div>
                                    <Link href={signInHref} className="btn-primary w-password-page w-button">
                                        {t("purchaseLogin")}
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    {purchaseEmail && (
                                        <div className="info-register-message password w-password-page w-form-fail !mx-0 !mt-0 mb-4">
                                            <div>{t.rich("purchaseBanner", { ...intelRich(), email: purchaseEmail })}</div>
                                        </div>
                                    )}
                                    <SignUpForm messages={messagesForm} lockedEmail={purchaseEmail} />
                                    {divider}
                                    <ContinueWithGoogle message={tGoogle("label")} />
                                    {purchaseEmail && <p className="text-sm text-neutral-600 mt-2 mb-0">{t("purchaseGoogleHint", { email: purchaseEmail })}</p>}
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center w-full mt-4">
                    <div className="flex header-nav-list-item middle items-center">
                        <Link href="/" className="flex nav-link header-nav-link p-0 mx-0">
                            <IoArrowBackOutline className="text-xl md:text-2xl mr-2" />
                            <p className="mb-0" style={{ marginTop: 2 }}>
                                {t("homepage")}
                            </p>
                        </Link>
                    </div>
                    <div className="flex header-nav-list-item middle items-center">
                        <Link href={signInHref} className="flex nav-link header-nav-link p-0">
                            <p className="mb-0">{t("alreadyAccount")}</p>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUp;

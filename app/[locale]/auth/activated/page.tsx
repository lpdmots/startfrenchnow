import { SlideFromBottom } from "@/app/components/animations/Slides";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/authOptions";
import { intelRich } from "@/app/lib/intelRich";

export const metadata = {
    robots: { index: false, follow: false },
};

// Seuls les dashboards connus sont acceptés comme destination après connexion
const PURCHASE_DASHBOARD_PATHS = new Set(["/fide/dashboard", "/courses/dashboard"]);

const Activated = async (props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) => {
    const searchParams = await props.searchParams;
    const t = await getTranslations("Auth.Activated");
    const session = await getServerSession(authOptions);
    // Connecté automatiquement juste après l'activation : plus besoin de passer par la page de connexion
    const isLoggedIn = !!session?.user?.email;
    const purchasePath = typeof searchParams?.purchase === "string" && PURCHASE_DASHBOARD_PATHS.has(searchParams.purchase) ? searchParams.purchase : null;
    const signInHref = purchasePath ? `/auth/signIn?${new URLSearchParams({ callbackUrl: purchasePath }).toString()}` : "/auth/signIn";
    const buttonHref = isLoggedIn ? purchasePath || "/" : signInHref;
    const buttonLabel = isLoggedIn ? (purchasePath ? t("btnPurchase") : t("btnStart")) : t("btnLogin");

    return (
        <div className="flex flex-col min-h-screen justify-center items-center">
            <div className="utility-page-wrap not-found">
                <div className="container-default w-container">
                    <div className="position-relative z-index-1">
                        <div className="flex-horizontal">
                            <div className="grid-2-columns _1-col-tablet position-relative">
                                <div className="flex justify-center w-full">
                                    <div className="image-wrapper max-w-[500px] border-solid border-[4px] border-[var(--neutral-800)] rounded-[32px] shadow-[13px_13px_0_0_var(--neutral-800)] max-[991px]:max-w-full max-[767px]:w-full max-[767px]:max-w-full max-[767px]:shadow-[13px_13px_0_0_var(--neutral-800)]" style={{ height: 270, width: 234, backgroundColor: "var(--primary)" }}>
                                        <SlideFromBottom>
                                            <Image src="/images/teacher-inversed-activated.png" height={270} width={234} alt="The teacher" className="image, object-cover" priority />
                                        </SlideFromBottom>
                                    </div>
                                </div>
                                <div id="w-node-ffe9a45f-94fb-9c90-1679-9bd8e1c7012d-33543d3f" className="inner-container _600px---tablet center">
                                    <div data-w-id="619efe17469a19c94a600b1500000000000b" className="utility-page-content mg-bottom-0 position-relative w-form">
                                        <div className="display-1 mg-bottom-8px">{t("congratulations")}</div>
                                        <h1 className="display-2">{t("title")}</h1>
                                        <p className={purchasePath ? "mb-4" : "mg-bottom-32px"}>{t.rich(isLoggedIn ? "descriptionConnected" : "description", intelRich())}</p>
                                        {purchasePath && <p className="mg-bottom-32px font-bold">{isLoggedIn ? t("purchaseReady") : t("purchaseAdded")}</p>}
                                        <div className="buttons-row center">
                                            <Link href={buttonHref} className="btn-primary full-width w-button">
                                                {buttonLabel}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Activated;

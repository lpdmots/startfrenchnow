"use client";

import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { Link, useRouter } from "@/i18n/navigation";
import Spinner from "@/app/components/common/Spinner";
import { activateAccount } from "@/app/serverActions/activationActions";

/**
 * Active le compte depuis le navigateur du client puis le connecte directement.
 * En cas d'échec de la connexion automatique, on retombe sur la page « Compte activé »
 * avec le bouton de connexion habituel.
 */
export const AccountActivation = ({ token, locale, messages }: { token: string; locale: string; messages: { activating: string; activationFailed: string; btnLogin: string } }) => {
    const router = useRouter();
    const started = useRef(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        (async () => {
            const result = await activateAccount(token, locale).catch(() => ({ status: "error" as const }));
            if (result.status === "error") {
                setFailed(true);
                return;
            }
            if (result.status !== "activated") {
                router.replace(`/auth/error/${result.status}`);
                return;
            }

            const activatedHref = result.purchasePath ? `/auth/activated?${new URLSearchParams({ purchase: result.purchasePath }).toString()}` : "/auth/activated";
            if (result.loginToken) {
                await signIn("auto-login", { token: result.loginToken, redirect: false }).catch(() => null);
            }
            router.replace(activatedHref);
            router.refresh();
        })();
    }, [token, locale, router]);

    return (
        <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 text-center">
            {failed ? (
                <>
                    <p className="text-lg mb-0">{messages.activationFailed}</p>
                    <Link href="/auth/signIn" className="btn-primary w-button">
                        {messages.btnLogin}
                    </Link>
                </>
            ) : (
                <>
                    <Spinner maxHeight="60px" color="var(--neutral-800)" />
                    <p className="text-lg mb-0">{messages.activating}</p>
                </>
            )}
        </main>
    );
};

"use client";

import { useSession } from "next-auth/react";
import type { Locale } from "@/i18n";
import type { FidePackSommaire } from "@/app/serverActions/productActions";
import { PackSommaire } from "../../components/PackSommaire";

/** Le sommaire du Pack, celui du tableau de bord : modules repliés, leçons offertes ouvertes à tous. */
export function Programme({ locale, sommaire }: { locale: Locale; sommaire: FidePackSommaire }) {
    const { data: session } = useSession();
    const hasPack = !!session?.user?.permissions?.some((p) => p.referenceKey === "pack_fide");
    return <PackSommaire locale={locale} fidePackSommaire={sommaire} hasPack={hasPack} defaultModuleIndex={0} lockedHref="/fide/pack-fide-fable#pk-tarifs" />;
}

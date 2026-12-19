import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { normalizeLocale } from "@/i18n";
import { authOptions } from "@/app/lib/authOptions";
import { getFidePackSommaire } from "@/app/serverActions/productActions";
import { LessonLayout } from "./LessonLayout";

export default async function VideosPostLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
    const locale = normalizeLocale((await params).locale);
    const session = await getServerSession(authOptions);
    const hasPack = !!session?.user?.permissions?.some((p) => p.referenceKey === "pack_fide");
    const fidePackSommaire = await getFidePackSommaire(locale, undefined, { withPrivateContent: true });
    const collapsed = (await cookies()).get("sfn-fide-contents")?.value === "closed";

    return (
        <LessonLayout initialCollapsed={collapsed} fidePackSommaire={fidePackSommaire} hasPack={hasPack}>
            {children}
        </LessonLayout>
    );
}

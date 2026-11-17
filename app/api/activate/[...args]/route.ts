import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { resolveAuthLocale } from "@/app/lib/authMailMessages";

export const dynamic = "force-dynamic";

interface Props {
    params: Promise<{ args: string[] }>;
}

/**
 * Lien d'activation envoyé par e-mail. On n'active rien ici (les antivirus de messagerie
 * ouvrent les liens avant le client) : on renvoie vers la page qui active le compte
 * et connecte le client depuis son navigateur.
 */
export async function GET(_request: NextRequest, props: Props) {
    const { args } = await props.params;
    const token = args.at(0);
    const locale = resolveAuthLocale(args.at(1));
    if (!token) {
        return redirect(`/${locale}/auth/error/no-user`);
    }
    return redirect(`/${locale}/auth/activate/${encodeURIComponent(token)}`);
}

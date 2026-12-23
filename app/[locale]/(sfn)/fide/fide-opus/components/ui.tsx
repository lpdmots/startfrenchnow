import { Children, Fragment, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n";
import { nbsp } from "../copy";

const spaced = (node: ReactNode): ReactNode => (typeof node === "string" ? nbsp(node) : Array.isArray(node) ? Children.toArray(node.map(spaced)) : node);

/** Les dictionnaires de /fide, avec les balises habillées pour cette page. */
export async function fideText(locale: Locale) {
    const translate = await getTranslations({ locale, namespace: "Fide" });
    const strong = (chunks: ReactNode) => <b>{chunks}</b>;
    const under = (chunks: ReactNode) => <b className="fo-under">{chunks}</b>;
    const plain = (chunks: ReactNode) => <Fragment>{chunks}</Fragment>;
    const mark = (chunks: ReactNode) => <mark>{chunks}</mark>;
    const to = (href: string) =>
        function InlineLink(chunks: ReactNode) {
            return href.startsWith("#") ? <a href={href} className="fo-inline">{chunks}</a> : <Link href={href} className="fo-inline">{chunks}</Link>;
        };
    const tags = {
        b: strong, strong, i: plain, textxl: plain, noWrap: plain, under, br: () => <br />, highlight: mark,
        ...Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((n) => [[`hs${n}`, mark], [`under${n}`, under]])),
    };
    return {
        t: (key: string) => nbsp(translate(key as never)),
        rich: (key: string, links: Record<string, string> = {}): ReactNode =>
            spaced(translate.rich(key as never, { ...tags, ...Object.fromEntries(Object.entries(links).map(([name, href]) => [name, to(href)])) } as never) as ReactNode),
    };
}
export type FideText = Awaited<ReturnType<typeof fideText>>;

/** « La même situation, [trois niveaux] » : les mots entre crochets passent au surligneur. */
export function Marked({ children }: { children: string }) {
    const [before, word, after] = nbsp(children).split(/[[\]]/);
    return <>{before}{word ? <mark>{word}</mark> : null}{after}</>;
}

import Image from "next/image";
import { Check, Minus, Plus } from "lucide-react";
import { BookFirstMeeting } from "../../components/BookFirstMeeting";
import { fill, type PackCopy } from "../copy";
import type { PackPageData } from "../data";
import { BuyPack } from "./BuyPack";
import { Price, Title, type Offers } from "./ui";

export function Packs({ copy, data, offers }: { copy: PackCopy; data: PackPageData; offers: Offers }) {
    const { packs, table } = copy;
    const values = { lessons: data.lessons, scenarios: data.stock.scenarios, listening: data.stock.listening, modules: data.stock.modules, diff: offers.premium.price - offers.classic.price };
    const cell = (value: string | boolean) =>
        typeof value === "string" ? (
            fill(value, values)
        ) : value ? (
            <>
                <Check aria-hidden size={22} strokeWidth={3} />
                <span className="sr-only">{table.yes}</span>
            </>
        ) : (
            <>
                <Minus aria-hidden size={20} />
                <span className="sr-only">{table.no}</span>
            </>
        );

    return (
        <section id="packs" className="pfo-section">
            <div className="pfo-wrap">
                <Title>{packs.title}</Title>
                <p className="pfo-lead">{packs.lead}</p>

                <div className="pfo-packs">
                    <article id="pack-classic" className="pfo-pack is-classic">
                        <h3>{copy.classic.name}</h3>
                        <p className="pfo-pack-for">{packs.classicFor}</p>
                        <p>{packs.classicText}</p>
                        <ul>
                            {packs.classicList.map((item) => (
                                <li key={item}>
                                    <Check aria-hidden size={20} strokeWidth={3} />
                                    {fill(item, values)}
                                </li>
                            ))}
                        </ul>
                        <div className="pfo-pack-buy">
                            <p>
                                <Price value={offers.classic.price} />
                                <span>{packs.once}</span>
                            </p>
                            <BuyPack checkout={offers.classic.checkout} label={copy.classic.choose} owned={copy.owned} tone="white" />
                        </div>
                    </article>

                    <article id="pack-premium" className="pfo-pack is-premium">
                        <Image className="pfo-pack-art" src="/images/fide/pack-fide-opus/premium-oral.webp" alt="" width={1481} height={1062} sizes="(max-width: 820px) 320px, 226px" />
                        <h3>{copy.premium.name}</h3>
                        <p className="pfo-pack-for">{packs.premiumFor}</p>
                        <p className="pfo-pack-text">{packs.premiumText}</p>
                        <p className="pfo-includes">
                            <Check aria-hidden size={20} strokeWidth={3} />
                            {packs.includes}
                        </p>
                        <ul>
                            {packs.premiumList.map((item) => (
                                <li key={item}>
                                    <Plus aria-hidden size={20} strokeWidth={3} />
                                    {fill(item, values)}
                                </li>
                            ))}
                        </ul>
                        <div className="pfo-pack-buy">
                            <p>
                                <Price value={offers.premium.price} />
                                <span>{packs.once}</span>
                            </p>
                            <BuyPack checkout={offers.premium.checkout} label={copy.premium.choose} owned={copy.owned} soon={copy.premium.soon} tone="ink" />
                        </div>
                    </article>
                </div>

                <p className="pfo-upgrade">
                    <b>{fill(packs.upgradeTitle)}</b> {fill(packs.upgrade, values)}
                </p>

                <div className="pfo-compare">
                    <table>
                        <caption>{table.caption}</caption>
                        <thead>
                            <tr>
                                <td />
                                <th scope="col" className="is-classic">
                                    {copy.classic.short}
                                </th>
                                <th scope="col" className="is-premium">
                                    {copy.premium.short}
                                </th>
                            </tr>
                        </thead>
                        {table.groups.map((group) => (
                            <tbody key={group.name}>
                                <tr className="pfo-group">
                                    <th scope="rowgroup">{group.name}</th>
                                    <td />
                                    <td className="is-premium" />
                                </tr>
                                {group.rows.map(([label, classic, premium]) => (
                                    <tr key={label}>
                                        <th scope="row">{label}</th>
                                        <td className={classic ? "" : "is-off"}>{cell(classic)}</td>
                                        <td className="is-premium">{cell(premium)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        ))}
                    </table>
                </div>
                <ul className="pfo-both">
                    {packs.both.map((item) => (
                        <li key={item}>
                            <Check aria-hidden size={18} strokeWidth={3} />
                            {item}
                        </li>
                    ))}
                </ul>
                <Call copy={copy.call} />
            </div>
        </section>
    );
}

function Call({ copy }: { copy: PackCopy["call"] }) {
    return (
        <div className="pfo-call">
            <Image src="/images/yoh-coussot-red-small.png" alt={copy.photo} width={88} height={88} />
            <div>
                <h3>{copy.title}</h3>
                <p>{copy.text}</p>
            </div>
            <BookFirstMeeting label={copy.book} className="pfo-meet" />
        </div>
    );
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/authOptions";
import { getProductData, toHours } from "@/app/lib/utils";
import { getFidePreparationClassProducts } from "@/app/serverActions/sanityReadActions";
import { getUserPurchases } from "@/app/serverActions/productActions";
import { PlanPicker } from "./PlanPicker";
import s from "./courses.module.css";

async function loadOffers() {
    const [session, products] = await Promise.all([getServerSession(authOptions), getFidePreparationClassProducts()]);
    const product = products.find((item) => item.maxQuantity > 1 || item.pricingDetails?.some((detail) => detail.plans?.length > 1)) ?? products[0];
    if (!product?.slug?.current || !product.pricingDetails?.some((detail) => detail.currency === "CHF")) return null;
    const userId = session?.user?._id;
    const lessons = userId ? await getUserPurchases(userId, "Fide Preparation Class") : null;
    const previous = toHours(lessons?.totalPurchasedMinutes ?? 0);
    const min = Math.max(1, product.minQuantity ?? 1);
    const max = (product.maxQuantity ?? 25) - previous;
    const options = Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => {
        const hours = i + min;
        const { planName, unitPrice, amount, initialAmount } = getProductData(product, hours, previous, "CHF");
        const plan = /master/i.test(planName ?? "") ? "Mastery" : /essential/i.test(planName ?? "") ? "Essentials" : "Boost";
        return { hours, plan, unitPrice, amount, initialAmount };
    });
    return { options, slug: product.slug.current, previous, loggedIn: !!userId };
}

export default async function Offers({ fr }: { fr: boolean }) {
    const data = await loadOffers().catch((error) => {
        console.error("Private course pricing unavailable", error);
        return null;
    });
    if (!data)
        return (
            <p className={s.notice} role="status">
                {fr
                    ? "Les tarifs sont momentanément indisponibles. Contactez-moi pour obtenir une offre."
                    : "Prices are temporarily unavailable. Please contact me for a quote."}
            </p>
        );
    if (!data.options.length)
        return <p className={s.notice}>{fr ? "Vous avez atteint le maximum d’heures." : "You’ve reached the maximum number of hours."}</p>;
    return <PlanPicker {...data} fr={fr} />;
}

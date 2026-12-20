// Envoie à IndexNow toutes les adresses du plan du site en ligne.
// Usage : node scripts/seo/indexnow-submit.mjs [--dry-run]
// À lancer après une grosse mise en ligne (nouvelles pages, nettoyage du plan…).
// Les publications courantes passent déjà par le webhook Sanity (/api/revalidate).

import { INDEXNOW_KEY, buildIndexNowPayloads, submitToIndexNow } from "../../app/lib/seo/indexNow.mjs";

const SITE = (process.env.SITE_URL || "https://startfrenchnow.ch").replace(/\/+$/, "");
const dryRun = process.argv.includes("--dry-run");

const keyResponse = await fetch(`${SITE}/${INDEXNOW_KEY}.txt`);
const keyText = (await keyResponse.text()).trim();
if (!keyResponse.ok || keyText !== INDEXNOW_KEY) {
    console.error(`Clé introuvable sur ${SITE}/${INDEXNOW_KEY}.txt (HTTP ${keyResponse.status}) : mettre le site en ligne d'abord.`);
    process.exit(1);
}

const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
console.log(`${urls.length} adresses dans le plan du site.`);

if (dryRun) {
    console.log(JSON.stringify(buildIndexNowPayloads(urls, SITE).map((p) => ({ ...p, urlList: `${p.urlList.length} adresses` })), null, 2));
    process.exit(0);
}

const results = await submitToIndexNow(urls, { siteUrl: SITE, timeoutMs: 30000 });
console.log(JSON.stringify(results));
// 200 = reçu, 202 = reçu (clé en cours de vérification). Le reste est une erreur.
process.exit(results.every((r) => r.status === 200 || r.status === 202) ? 0 : 1);

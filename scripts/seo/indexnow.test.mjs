import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
    INDEXNOW_KEY,
    buildIndexNowPayloads,
    getPublicPathsForPost,
    getRemovedPathsForPost,
    submitToIndexNow,
} from "../../app/lib/seo/indexNow.mjs";

const NOW = new Date("2026-12-20T12:00:00Z");

test("la clé est servie à la racine du site", () => {
    const file = readFileSync(new URL(`../../public/${INDEXNOW_KEY}.txt`, import.meta.url), "utf8");
    assert.equal(file.trim(), INDEXNOW_KEY);
    assert.match(INDEXNOW_KEY, /^[a-zA-Z0-9-]{8,128}$/);
});

test("le proxy des langues laisse passer le fichier de clé", () => {
    const proxy = readFileSync(new URL("../../proxy.ts", import.meta.url), "utf8");
    assert.match(proxy, /indexnow-\|/);
});

test("article de blog prêt et publié : adresses EN et FR", () => {
    const paths = getPublicPathsForPost(
        { slug: "le-passe-compose", categories: ["grammar"], isReady: true, publishedAt: "2026-12-01T00:00:00Z" },
        NOW,
    );
    assert.deepEqual(paths, ["/blog/post/le-passe-compose", "/fr/blog/post/le-passe-compose"]);
});

test("article pas prêt ou pas encore publié : rien", () => {
    assert.deepEqual(getPublicPathsForPost({ slug: "a", categories: ["tips"], isReady: false, publishedAt: "2026-12-01" }, NOW), []);
    assert.deepEqual(getPublicPathsForPost({ slug: "a", categories: ["tips"], isReady: true, publishedAt: "2027-01-01" }, NOW), []);
    assert.deepEqual(getPublicPathsForPost({ slug: "a", categories: ["tips"], isReady: true }, NOW), []);
});

test("leçon de cours : seulement en accès libre", () => {
    assert.deepEqual(getPublicPathsForPost({ slug: { current: "intro" }, categories: ["udemy_course_beginner"], isPreview: true }, NOW), [
        "/courses/beginners/intro",
        "/fr/courses/beginners/intro",
    ]);
    assert.deepEqual(getPublicPathsForPost({ slug: "intro", categories: ["udemy_course_dialogs"], isPreview: null }, NOW), []);
});

test("Pack FIDE : vidéo ou scénario selon le pack, seulement en accès libre", () => {
    assert.deepEqual(getPublicPathsForPost({ slug: "decrire-un-logement", categories: ["pack_fide"], packages: ["pack_fide"], isPreview: true }, NOW), [
        "/fide/videos/decrire-un-logement",
        "/fr/fide/videos/decrire-un-logement",
    ]);
    assert.deepEqual(getPublicPathsForPost({ slug: "s1", categories: ["pack_fide"], packages: ["pack_fide_scenarios"], isPreview: true }, NOW), [
        "/fide/scenarios/s1",
        "/fr/fide/scenarios/s1",
    ]);
    assert.deepEqual(getPublicPathsForPost({ slug: "s2", categories: ["pack_fide"], packages: ["pack_fide"], isPreview: false }, NOW), []);
});

test("post supprimé : on signale l'ancienne adresse d'article seulement", () => {
    assert.deepEqual(getRemovedPathsForPost({ slug: "vieux", categories: ["culture"] }), ["/blog/post/vieux", "/fr/blog/post/vieux"]);
    assert.deepEqual(getRemovedPathsForPost({ slug: "lecon", categories: ["udemy_course_beginner"] }), []);
    assert.deepEqual(getRemovedPathsForPost({}), []);
});

test("charge utile : même domaine, sans doublon, par paquets de 10 000", () => {
    const urls = ["https://startfrenchnow.ch/a", "https://startfrenchnow.ch/a", "https://autre.ch/b", "pas une url"];
    assert.deepEqual(buildIndexNowPayloads(urls, "https://startfrenchnow.ch/"), [
        {
            host: "startfrenchnow.ch",
            key: INDEXNOW_KEY,
            keyLocation: `https://startfrenchnow.ch/${INDEXNOW_KEY}.txt`,
            urlList: ["https://startfrenchnow.ch/a"],
        },
    ]);

    const many = Array.from({ length: 10001 }, (_, i) => `https://startfrenchnow.ch/p${i}`);
    assert.deepEqual(
        buildIndexNowPayloads(many).map((p) => p.urlList.length),
        [10000, 1],
    );
    assert.deepEqual(buildIndexNowPayloads([]), []);
});

test("l'envoi ne lève jamais d'erreur", async () => {
    const calls = [];
    const ok = await submitToIndexNow(["https://startfrenchnow.ch/a"], {
        fetchImpl: async (url, init) => {
            calls.push({ url, body: JSON.parse(init.body) });
            return { status: 202, ok: true };
        },
    });
    assert.deepEqual(ok, [{ count: 1, status: 202, ok: true }]);
    assert.equal(calls[0].url, "https://api.indexnow.org/indexnow");

    const failed = await submitToIndexNow(["https://startfrenchnow.ch/a"], {
        fetchImpl: async () => {
            throw new Error("réseau");
        },
    });
    assert.equal(failed[0].ok, false);
    assert.equal(failed[0].error, "réseau");
});

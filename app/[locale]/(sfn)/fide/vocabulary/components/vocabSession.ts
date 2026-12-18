// Page « Mon vocabulaire » : préparation des exercices (fonctions pures, côté navigateur).
// Repris de la maquette fide-work/maquette-vocab.

import type { VocabFormat, VocabWord } from "@/app/types/fide/memory";

export type SessionWord = VocabWord & { theme: string };

export interface Item {
    fmt: VocabFormat;
    words: SessionWord[];
}

export const shuffle = <T,>(a: T[]): T[] => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
};

const ART = /^(les |le |la |l['’])/i;
export const splitArt = (fr: string): [string, string] => {
    const m = fr.match(ART);
    return m ? [m[1], fr.slice(m[1].length)] : ["", fr];
};
const genderOf = (fr: string) => (splitArt(fr)[0] || "").toLowerCase().trim();
export const norm = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").replace(/[.!]+$/, "").trim();
export const noAcc = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Les paires se font par groupes de 4 à 6 mots ; moins de 3 mots : choix parmi 4. Sans audio, l'écoute devient un choix. */
export function buildItems(words: SessionWord[], formatOf: (w: SessionWord) => VocabFormat): Item[] {
    const items: Item[] = [];
    const groups = new Map<VocabFormat, SessionWord[]>();
    for (const w of words) {
        const f = formatOf(w);
        groups.set(f, [...(groups.get(f) ?? []), w]);
    }
    for (const [fmt, ws] of Array.from(groups.entries())) {
        if (fmt === "pairs") {
            if (ws.length < 3) {
                ws.forEach((w) => items.push({ fmt: "choice", words: [w] }));
                continue;
            }
            const k = Math.ceil(ws.length / 6);
            const size = Math.ceil(ws.length / k);
            for (let i = 0; i < ws.length; i += size) items.push({ fmt, words: ws.slice(i, i + size) });
        } else ws.forEach((w) => items.push({ fmt: fmt === "listen" && !w.audio ? "choice" : fmt, words: [w] }));
    }
    return items;
}

/** Leurres : même thème d'abord, et pour le français le même article (on ne devine pas au genre). */
export function distractors(word: SessionWord, pool: SessionWord[], field: "fr" | "en", n = 3): SessionWord[] {
    const g = genderOf(word.fr);
    const seen = new Set([norm(word[field])]);
    const scored = pool
        .filter((w) => w.id !== word.id)
        .map((w) => ({ w, s: (w.theme === word.theme ? 2 : 0) + (field === "fr" && genderOf(w.fr) === g ? 1 : 0) + Math.random() }))
        .sort((a, b) => b.s - a.s);
    const out: SessionWord[] = [];
    for (const { w } of scored) {
        if (out.length >= n) break;
        if (seen.has(norm(w[field]))) continue;
        seen.add(norm(w[field]));
        out.push(w);
    }
    return out;
}

/** Correction de l'écriture : juste, juste avec remarque (accent ou article oublié), ou faux. */
export function checkWriting(value: string, fr: string): { ok: boolean; warn?: "accent" | "article" } {
    const v = norm(value);
    const full = norm(fr);
    const noun = norm(splitArt(fr)[1]);
    if (v === full) return { ok: true };
    if (noAcc(v) === noAcc(full)) return { ok: true, warn: "accent" };
    if (v === noun || noAcc(v) === noAcc(noun)) return { ok: true, warn: "article" };
    return { ok: false };
}

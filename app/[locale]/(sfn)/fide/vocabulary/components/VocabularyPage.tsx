"use client";

// Page « Mon vocabulaire » du Pack FIDE : révision du jour (3 étapes sur 3 jours), entraînement libre et thèmes.
// Reprise de la maquette fide-work/maquette-vocab (validée par Nicolas le 18.12.2026).
// Règles : app/lib/fideMemoryRules.ts ; enregistrement : app/serverActions/fideMemoryActions.ts.

import "./vocabulary.css";
import {AnswerChoices,PairBoard} from "../../components/practice/Practice";
import {ListeningPlayer} from "../../components/practice/ListeningPlayer";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Play, X } from "lucide-react";
import { emptyWord, isDue, isOut, LEARNED_STEP, reinclude, statusOf, VOCAB_FORMATS } from "@/app/lib/fideMemoryRules";
import { saveVocabSession, setVocabExcluded, setVocabFormats, setVocabTheme } from "@/app/serverActions/fideMemoryActions";
import type { VocabFormat, VocabOverview, VocabTheme, VocabWordState } from "@/app/types/fide/memory";
import { audioUrl } from "@/app/[locale]/(sfn)/fide/videos/(lessons)/[slug]/components/lesson/lessonUtils";
import { buildItems, checkWriting, decoyCount, decoyLetters, distractors, norm, noAcc, type Item, type SessionWord, shuffle, splitArt } from "./vocabSession";
import { vocabText } from "./vocabText";

type Locale = "fr" | "en";

const ICONS = {
    today: '<svg width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="#2b2a28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="14" width="38" height="40" rx="5" fill="#c8c2b6"/><rect x="10" y="10" width="38" height="40" rx="5" fill="#fff"/><path d="M10 21h38M20 6v8M38 6v8"/><path d="M19 34l5 5 10-11" stroke="#00c9a7" stroke-width="4.5"/></svg>',
    free: '<svg width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="#2b2a28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="34" cy="34" r="20" fill="#c8c2b6"/><circle cx="30" cy="30" r="20" fill="#fff"/><circle cx="30" cy="30" r="11" fill="#ffc431"/><circle cx="30" cy="30" r="3" fill="#2b2a28"/><path d="M30 30l22-22M44 8h8v8"/></svg>',
    themes: '<svg width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="#2b2a28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="12" width="42" height="42" rx="6" fill="#c8c2b6"/><rect x="8" y="8" width="42" height="42" rx="6" fill="#fff"/><rect x="15" y="16" width="8" height="8" rx="2" fill="#1c92ff"/><rect x="15" y="34" width="8" height="8" rx="2" fill="#fff"/><path d="M29 20h14M29 38h10"/></svg>',
};

const Speaker = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3.5 9.2v5.6h3.6L12 19V5L7.1 9.2z" fill="currentColor" />
        <path d="M15.5 9a4.4 4.4 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
);

function Band({ color, icon, title, text, first }: { color: string; icon: keyof typeof ICONS; title: string; text: string; first?: boolean }) {
    return (
        <header className={`band ${color} ${first ? "first" : ""}`}>
            <span className="disc" dangerouslySetInnerHTML={{ __html: ICONS[icon] }} />
            <div>
                <h2>{title}</h2>
                <p>{text}</p>
            </div>
        </header>
    );
}

// ---------- Séance ----------

interface ItemState {
    done: boolean;
    ok?: boolean;
    warn?: "accent" | "article";
    pick?: string;
    value?: string;
}
interface LiveItem extends Item {
    state: ItemState;
    opts?: SessionWord[];
    left?: SessionWord[];
    right?: SessionWord[];
    matched?: Record<string, boolean>;
    sel?: { side: "en" | "fr"; id: string } | null;
    flash?: { en: string; fr: string } | null;
    art?: string;
    target?: string[];
    tiles?: { c: string; k: number }[];
    /** Nombre de lettres en trop (mots courts). */
    extra?: number;
    filled?: Array<{ c: string; tile: number } | " " | null>;
    used?: Record<number, boolean>;
}
interface Session {
    mode: "today" | "free";
    items: LiveItem[];
    i: number;
    results: Record<string, boolean>;
    total: number;
    /** Étape de chaque mot au début (révision du jour). */
    stepAtStart: Record<string, number>;
    excludedNow: string[];
    pool: SessionWord[];
}

type SaveState = "idle" | "saving" | "saved" | "error";

export default function VocabularyPage({ overview: initial, locale, autoStart }: { overview: VocabOverview; locale: Locale; autoStart?: "today" | "free" }) {
    const t = vocabText(locale);
    const [ov, setOv] = useState<VocabOverview>(initial);
    const [view, setView] = useState<"home" | "session" | "result">("home");
    const [, setTick] = useState(0);
    const rerender = useCallback(() => setTick((n) => n + 1), []);
    const ses = useRef<Session | null>(null);
    const [saveState, setSaveState] = useState<SaveState>("idle");
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [freeOpen, setFreeOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [card, setCard] = useState(0);
    const [translation, setTranslation] = useState<string | null>(null);
    const [moreOpen, setMoreOpen] = useState(false);
    const [openThemes, setOpenThemes] = useState<Record<string, boolean>>({});
    const [free, setFree] = useState<{ format: VocabFormat; themes: string[] | null; count: number }>({ format: "choice", themes: null, count: 10 });
    const player = useRef<HTMLAudioElement | null>(null);
    const [rate,setRate]=useState(1);
    const [playing, setPlaying] = useState<string | null>(null);
    const nextBtn = useRef<HTMLButtonElement | null>(null);
    const writeInput = useRef<HTMLInputElement | null>(null);
    const topRef = useRef<HTMLDivElement | null>(null);

    // ---------- Données ----------
    const st = useCallback((id: string): VocabWordState => ov.states[id] ?? emptyWord(id), [ov.states]);
    const themesOn = ov.themes.filter((th) => th.on);
    const allWords = useMemo(() => {
        const map = new Map<string, SessionWord>();
        for (const th of ov.themes) for (const w of th.words) if (!map.has(w.id)) map.set(w.id, { ...w, theme: th.postId });
        return map;
    }, [ov.themes]);
    const dueWords = useMemo(() => {
        const seen = new Set<string>();
        const out: SessionWord[] = [];
        for (const th of ov.themes) {
            if (!th.on) continue;
            for (const w of th.words) {
                if (seen.has(w.id) || !isDue(ov.states[w.id] ?? emptyWord(w.id), ov.today)) continue;
                seen.add(w.id);
                out.push({ ...w, theme: th.postId });
            }
        }
        return out;
    }, [ov]);
    const hasProgress = (th: VocabTheme) => th.words.some((w) => ov.states[w.id]);

    const patchStates = (patch: Record<string, VocabWordState>) => setOv((o) => ({ ...o, states: { ...o.states, ...patch } }));

    // ---------- Audio ----------
    const play = useCallback((w?: { id: string; audio?: string | null }) => {
        if (!w?.audio) return;
        if (!player.current) {
            player.current = new Audio();
            player.current.addEventListener("ended", () => setPlaying(null));
        }
        player.current.pause();
        player.current.src = audioUrl(w.audio);
        player.current.play().catch(() => setPlaying(null));
        setPlaying(w.id);
    }, []);
    useEffect(() => () => player.current?.pause(), []);
    const SayBtn = ({ w }: { w: SessionWord | { id: string; fr: string; audio?: string | null } }) =>
        w.audio ? (
            <button type="button" className={`say ${playing === w.id ? "on" : ""}`} aria-label={t.themes.listen(w.fr)} onClick={() => play(w)}>
                <Speaker />
            </button>
        ) : null;

    // Image du mot : seulement pour les mots qu'on peut dessiner (sinon rien). Décorative : le mot est écrit à côté.
    const WordPic = ({ w, size }: { w: { image?: string | null }; size: "big" | "card" | "small" }) =>
        // Petites webp déjà à la bonne taille sur CloudFront : pas besoin de next/image
        // eslint-disable-next-line @next/next/no-img-element
        w.image ? <img className={`pic pic-${size}`} src={audioUrl(w.image)} alt="" width={size === "small" ? 40 : 160} height={size === "small" ? 40 : 160} loading="lazy" decoding="async" /> : null;

    // ---------- Actions enregistrées ----------
    const run = async (action: () => Promise<{ ok: boolean; overview?: VocabOverview }>) => {
        try {
            const res = await action();
            if (res.ok && res.overview) setOv(res.overview);
        } catch (e) {
            console.error(e);
        }
    };
    const exclude = (id: string, excluded: boolean) => {
        const s = st(id);
        patchStates({ [id]: excluded ? { ...s, excluded: true } : reinclude(s) });
        run(() => setVocabExcluded({ id, excluded }));
    };
    const toggleTheme = (th: VocabTheme) => {
        const on = !th.on;
        setOv((o) => ({ ...o, themes: o.themes.map((x) => (x.postId === th.postId ? { ...x, on } : x)) }));
        run(() => setVocabTheme({ postId: th.postId, on }));
    };
    const setFormat = (k: number, f: VocabFormat) => {
        const formats = ov.formats.map((x, j) => (j === k ? f : x)) as VocabFormat[];
        setOv((o) => ({ ...o, formats }));
        run(() => setVocabFormats({ formats }));
    };

    // ---------- Séance ----------
    const prepItem = () => {
        const s = ses.current;
        const it = s?.items[s.i];
        if (!s || !it) return;
        it.state = { done: false };
        const w = it.words[0];
        if (it.fmt === "choice") it.opts = shuffle([w, ...distractors(w, s.pool, "fr")]);
        if (it.fmt === "listen") it.opts = shuffle([w, ...distractors(w, s.pool, "en")]);
        if (it.fmt === "pairs") {
            it.left = shuffle(it.words);
            it.right = shuffle(it.words);
            it.matched = {};
            it.sel = null;
            it.flash = null;
        }
        if (it.fmt === "letters") {
            const [art, rest] = splitArt(w.fr);
            it.art = art;
            it.target = Array.from(rest);
            const letters = it.target.filter((c) => c !== " ");
            const extra = decoyLetters(letters, decoyCount(letters.length)).map((c) => ({ c, k: -1 }));
            let tiles = shuffle([...it.target.map((c, k) => ({ c, k })).filter((x) => x.c !== " "), ...extra]);
            const plain = letters.join("");
            if (!extra.length && tiles.length > 1 && tiles.map((x) => x.c).join("") === plain) tiles = tiles.reverse();
            it.extra = extra.length;
            it.tiles = tiles;
            it.filled = it.target.map((c) => (c === " " ? " " : null));
            it.used = {};
        }

    };
    const start = (mode: "today" | "free") => {
        player.current?.pause();
        setPlaying(null);
        let words: SessionWord[];
        let formatOf: (w: SessionWord) => VocabFormat;
        if (mode === "today") {
            // Jour 1, puis jour 2, puis jour 3 ; à l'intérieur, thème par thème (des paires d'un même thème)
            words = [0, 1, 2].flatMap((k) => ov.themes.flatMap((th) => shuffle(dueWords.filter((w) => w.theme === th.postId && st(w.id).step === k))));
            formatOf = (w) => ov.formats[Math.min(st(w.id).step, 2)];
        } else {
            const ids = free.themes ?? themesOn.map((th) => th.postId);
            const seen = new Set<string>();
            words = shuffle(ov.themes.filter((th) => ids.includes(th.postId)).flatMap((th) => th.words.map((w) => ({ ...w, theme: th.postId })))).filter((w) => !seen.has(w.id) && !!seen.add(w.id));
            if (free.count) words = words.slice(0, free.count);
            formatOf = () => free.format;
        }
        if (!words.length) return;
        ses.current = {
            mode,
            items: buildItems(words, formatOf).map((it) => ({ ...it, state: { done: false } })),
            i: 0,
            results: {},
            total: words.length,
            stepAtStart: Object.fromEntries(words.map((w) => [w.id, st(w.id).step])),
            excludedNow: [],
            pool: Array.from(allWords.values()),
        };
        prepItem();
        setSaveState("idle");
        setView("session");
        topRef.current?.scrollIntoView({ block: "start" });
    };
    // Lien direct du tableau de bord (?start=today ou ?start=free) : une seule fois, puis l'adresse redevient simple.
    const autoStarted = useRef(false);
    useEffect(() => {
        if (!autoStart || autoStarted.current) return;
        autoStarted.current = true;
        window.history.replaceState(null, "", window.location.pathname);
        if (autoStart === "today" && dueWords.length) start("today");
        if (autoStart === "free") {
            setFreeOpen(true);
            setTimeout(() => document.getElementById("fv-free")?.scrollIntoView({ block: "start", behavior: "smooth" }), 50);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const mark = (id: string, ok: boolean) => {
        const s = ses.current!;
        if (!(id in s.results)) s.results[id] = ok;
    };
    const save = async () => {
        const s = ses.current;
        if (!s || s.mode !== "today") return;
        const results = Object.entries(s.results).map(([id, ok]) => ({ id, ok }));
        if (!results.length) return setSaveState("saved");
        setSaveState("saving");
        try {
            const res = await saveVocabSession({ results });
            if (res.ok && res.overview) {
                setOv(res.overview);
                setSaveState("saved");
            } else setSaveState("error");
        } catch {
            setSaveState("error");
        }
    };
    const finish = () => {
        setView("result");
        topRef.current?.scrollIntoView({ block: "start" });
        save();
    };
    const next = () => {
        const s = ses.current!;
        s.i++;
        if (s.i >= s.items.length) return finish();
        prepItem();
        rerender();
    };
    const answer = (ok: boolean, warn?: "accent" | "article") => {
        const s = ses.current!;
        const it = s.items[s.i];
        if(it.state.done)return;
        it.state = { ...it.state, done: true, ok, warn };
        mark(it.words[0].id, ok);
        if(it.fmt!=="listen")play(it.words[0]);
        rerender();
        if (ok && !warn) setTimeout(() => ses.current === s && s.items[s.i] === it && next(), 1100);
    };
    const skipKnown = (id: string) => {
        const s = ses.current!;
        exclude(id, true);
        s.excludedNow.push(id);
        s.total -= 1;
        next();
    };
    const quit = () => {
        player.current?.pause();setPlaying(null);
        ses.current = null;
        setView("home");
    };

    const it = view === "session" ? ses.current?.items[ses.current.i] : undefined;
    useEffect(() => {
        if (view !== "session" || !it) return;
        if (it.state.done) nextBtn.current?.focus();
        else if (it.fmt === "write") writeInput.current?.focus();
    });

    const onPair = (side: "en" | "fr", id: string) => {
        if (!it || it.state.done) return;
        if (!it.sel || it.sel.side === side) {
            it.sel = it.sel?.id===id?null:{ side, id };
            it.flash = null;
            return rerender();
        }
        const enId = side === "en" ? id : it.sel.id;
        const frId = side === "fr" ? id : it.sel.id;
        it.sel = null;
        if (enId === frId) {
            it.matched![enId] = true;
            mark(enId, true);
            it.flash = null;
            play(allWords.get(enId));
            if (Object.keys(it.matched!).length === it.words.length) it.state = { done: true, ok: true };
        } else {
            // Erreur : les deux mots de la paire fausse sont ratés pour aujourd'hui
            mark(enId, false);
            mark(frId, false);
            const flash = { en: enId, fr: frId };
            it.flash = flash;
            setTimeout(() => {
                if (it.flash === flash) {
                    it.flash = null;
                    rerender();
                }
            }, 700);
        }
        rerender();
    };
    const onTile = (k: number) => {
        if (!it || it.state.done || !it.filled) return;
        const slot = it.filled.findIndex((x) => x === null);
        if (slot < 0) return;
        it.filled[slot] = { c: it.tiles![k].c, tile: k };
        it.used![k] = true;
        if (!it.filled.includes(null)) {
            const got = it.filled.map((x) => (x === " " ? " " : x!.c)).join("");
            return answer(got === it.target!.join(""));
        }
        rerender();
    };
    const onSlot = (k: number) => {
        if (!it || it.state.done || !it.filled) return;
        const f = it.filled[k];
        if (f && f !== " ") {
            delete it.used![f.tile];
            it.filled[k] = null;
            rerender();
        }
    };
    const onWrite = (e: FormEvent) => {
        e.preventDefault();
        if (!it || it.state.done) return;
        const value = writeInput.current?.value ?? "";
        it.state.value = value;
        if (!value.trim()) return;
        const r = checkWriting(value, it.words[0].fr);
        answer(r.ok, r.warn);
    };

    // ---------- Rendu ----------
    const minutes = Math.max(1, Math.round((dueWords.length * 15) / 60));
    const fr = locale === "fr";
    const activeIds = new Set(themesOn.flatMap(th=>th.words.map(w=>w.id)));
    const studying = Array.from(allWords.values()).filter(w=>activeIds.has(w.id) && !st(w.id).excluded);
    const left = studying.filter(w=>!isOut(st(w.id))).length;
    // Les mots avec une image d'abord (tri stable : l'ordre des thèmes est gardé dans chaque groupe)
    const deck = (studying.length ? studying : Array.from(allWords.values()).filter(w=>!st(w.id).excluded))
        .sort((a,b)=>Number(!a.image)-Number(!b.image));
    const index = card % Math.max(deck.length,1);
    const word = deck[index];
    const turn = (step:number) => {
        player.current?.pause();
        setPlaying(null);
        setTranslation(null);
        setCard((index+deck.length+step)%deck.length);
    };
    const normalize = (s:string) => noAcc(norm(s));
    const query = normalize(search);
    const matching = (th:VocabTheme) => th.words.filter(w=>normalize(th.title+" "+w.fr+" "+w.en).includes(query));

    const renderToday = () => {
        const byStep = [0, 1, 2].map((k) => dueWords.filter((w) => st(w.id).step === k).length);
        const n = dueWords.length;
        return (
            <>
            <div className="fd-intro">
              <h1>{fr?"Mon":"My"} <strong>{fr?"vocabulaire":"vocabulary"}</strong></h1>
              <span>{studying.length ? t.themes.learnedOf(studying.length-left,studying.length)+" · "+ themesOn.length + (fr?" thème":" topic")+(themesOn.length>1?"s":"") : fr?"Choisissez un premier thème.":"Choose a topic to get started."}</span>
            </div>
            <div className="fv-start">
              <section className="fv-study">
                <div>
                 <h2>{n?(fr?`${n} ${t.today.words(n)} à revoir`:`${n} ${t.today.words(n)} to review`):studying.length?(fr?"Révision terminée !":"Review complete!"):(fr?"Vos premiers mots":"Your first words")}</h2>
                 <p>{n?t.today.minutes(minutes):!themesOn.length?t.today.noTheme:left?t.today.doneLeft(left):t.today.allLearned}</p>
                 {n>0&&<button type="button" className="btn" onClick={()=>start("today")}><Play size={16} fill="currentColor"/>{t.today.start}</button>}
                 <button className="link" aria-controls="fv-free" aria-expanded={freeOpen} onClick={()=>setFreeOpen(v=>!v)}>{t.free.title}</button>
                </div>
                <Image loading="eager" width={155} height={155} src="/images/fide/dashboard/reviser.webp" alt=""/>
              </section>
              {/* Un clic ailleurs que sur un bouton (son, traduction, flèches) passe à la carte suivante. Au clavier, la flèche « Carte suivante » reste là. */}
              {word&&<section className="fv-flash" onClick={e=>{if(!(e.target as HTMLElement).closest("button,a"))turn(1)}}>
                <div>
                    <button aria-label={fr?"Carte précédente":"Previous card"} onClick={()=>turn(-1)}><ArrowLeft size={18}/></button>
                    <span>{studying.length?"":fr?"Aperçu · ":"Preview · "}{fr?`Carte ${index+1} sur ${deck.length}`:`Card ${index+1} of ${deck.length}`}</span>
                    <button aria-label={fr?"Carte suivante":"Next card"} onClick={()=>turn(1)}><ArrowRight size={18}/></button>
                </div>
                {/* Sans dessin, on garde la place de l'image : la carte ne change pas de hauteur. */}
                {word.image?<WordPic w={word} size="card"/>:<span className="pic pic-card" aria-hidden/>}
                <div aria-live="polite"><SayBtn w={word}/><h2 lang="fr">{word.fr}</h2></div>
                <button className="link" lang={translation===word.id?"en":locale} aria-expanded={translation===word.id} onClick={()=>setTranslation(translation===word.id?null:word.id)}>{translation===word.id?word.en:fr?"Voir la traduction":"Show translation"}</button>
              </section>}
            </div>
            <button type="button" className="link fv-settings" aria-expanded={settingsOpen} onClick={()=>setSettingsOpen(v=>!v)}>{settingsOpen?t.today.closeSettings:t.today.settings}</button>
            {settingsOpen&&<div className="fv-custom">
               <p>{t.today.text}</p>
               <ul className="steps">{byStep.map((n,k)=><li key={k}><b>{t.today.day(k+1)}</b><span>{n}</span><span>{t.formats[ov.formats[k]]}</span></li>)}</ul>
                            <div className="field" style={{ gridColumn: "1/-1" }}>
                                <span>{t.today.settingsLabel}</span>
                                {[0, 1, 2].map((k) => (
                                    <label key={k} className="set-row">
                                        <b>{t.today.day(k + 1)}</b>
                                        <select value={ov.formats[k]} onChange={(e) => setFormat(k, e.target.value as VocabFormat)}>
                                            {VOCAB_FORMATS.map((f) => (
                                                <option key={f} value={f}>
                                                    {t.formats[f]}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                ))}
                                <p className="note">{t.today.settingsNote}</p>
                            </div>

            </div>}
            </>
        );
    };

    const renderFree = () => {
        const chosen = free.themes ?? themesOn.map((th) => th.postId);
        const listed = ov.themes;
        return (
            <section>
                <Band color="c-purple" icon="free" title={t.free.title} text={t.free.text} />
                <div className="sheet c-purple">
                    <div className="sheet-body">
                                <div className="field" style={{ marginTop: 0 }}>
                                    <span>{t.free.exercise}</span>
                                    <div className="chips">
                                        {VOCAB_FORMATS.map((f) => (
                                            <button key={f} type="button" className="chip" aria-pressed={free.format === f} onClick={() => setFree((x) => ({ ...x, format: f }))}>
                                                {t.formats[f]}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="field">
                                    <span>{t.free.themes}</span>
                                    <div className="chips">
                                        {listed.map((th) => {
                                            const on = chosen.includes(th.postId);
                                            return (
                                                <label key={th.postId} className={`chip ${on ? "on" : ""}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={on}
                                                        onChange={(e) =>
                                                            setFree((x) => ({ ...x, themes: e.target.checked ? [...chosen, th.postId] : chosen.filter((id) => id !== th.postId) }))
                                                        }
                                                    />
                                                    {th.title}
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="field">
                                    <span>{t.free.count}</span>
                                    <div className="chips">
                                        {[10, 20, 0].map((n) => (
                                            <button key={n} type="button" className="chip" aria-pressed={free.count === n} onClick={() => setFree((x) => ({ ...x, count: n }))}>
                                                {n || t.free.all}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="today-foot" style={{ marginTop: 20 }}>
                                    <button type="button" className="btn" disabled={!chosen.length} onClick={() => start("free")}>
                                        {t.free.start}
                                    </button>
                                    <button type="button" className="link" onClick={() => setFreeOpen(false)}>
                                        {t.free.close}
                                    </button>
                                </div>

                    </div>
                </div>
            </section>
        );
    };

    const themeCard = (th: VocabTheme, unseen: boolean) => {
        const n = th.words.length;
        const excl = th.words.filter((w) => st(w.id).excluded).length;
        const ok = th.words.filter((w) => !st(w.id).excluded && st(w.id).step >= LEARNED_STEP).length;
        const mid = th.words.filter((w) => !isOut(st(w.id)) && st(w.id).lastDay).length;
        const open = openThemes[th.postId] ?? !!query;
        const progress = hasProgress(th);
        const counts = `${t.themes.learnedOf(ok, n)}${excl ? ` · ${t.themes.excluded(excl)}` : ""}`;
        const meta = unseen && !th.on && !progress ? t.themes.words(n) : th.on ? counts : `${t.themes.off} · ${ok || mid || excl ? `${counts}, ${t.themes.kept}` : t.themes.words(n)}`;
        return (
            <div key={th.postId} className={`theme ${th.on ? "" : "off"}`}>
                <div className="theme-row">
                    <button type="button" className="switch" role="switch" aria-checked={th.on} aria-label={t.themes.toggle(th.title)} onClick={() => toggleTheme(th)} />
                    <div>
                        <div className="theme-title">{th.title}</div>
                        <div className="theme-meta">
                            {meta}
                            {!th.watched && (th.on || progress) && <span className="tag t-new">{t.themes.notSeen}</span>}
                        </div>
                    </div>
                    <button type="button" className="link" aria-expanded={open} onClick={() => setOpenThemes((o) => ({ ...o, [th.postId]: !open }))}>
                        {open ? t.themes.hide : t.themes.show}
                    </button>
                    {!(unseen && !th.on && !progress) && (
                        <div className="bar" aria-hidden="true">
                            <i className="b-ok" style={{ width: `${(ok / n) * 100}%` }} />
                            <i className="b-mid" style={{ width: `${(mid / n) * 100}%` }} />
                            <i className="b-off" style={{ width: `${(excl / n) * 100}%` }} />
                        </div>
                    )}
                </div>
                {open && (
                    <ul className="words">
                        {matching(th).map((w) => {
                            const s = st(w.id);
                            const status = statusOf(s);
                            const label =
                                status === "learning"
                                    ? `${t.themes.step(s.step + 1)} · ${isDue(s, ov.today) ? t.themes.todayTag : t.themes.tomorrowTag}`
                                    : status === "learned"
                                      ? `✓ ${t.themes.status.learned}`
                                      : t.themes.status[status];
                            const cls = status === "learned" ? "t-ok" : status === "excluded" ? "t-off" : status === "learning" ? "t-mid" : "t-new";
                            return (
                                <li key={w.id}>
                                    <span className="w-fr" lang="fr">
                                        <SayBtn w={w} /> <WordPic w={w} size="small" /> {w.fr}
                                    </span>
                                    <span className="w-en" lang="en">
                                        {w.en}
                                    </span>
                                    <span className={`tag ${cls}`}>{label}</span>
                                    {isOut(s) ? (
                                        <button type="button" className="link w-act" onClick={() => exclude(w.id, false)}>
                                            {t.themes.reinclude}
                                        </button>
                                    ) : (
                                        <button type="button" className="link w-act" title={t.themes.excludeTitle} onClick={() => exclude(w.id, true)}>
                                            {t.themes.exclude}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        );
    };

    const renderThemes = () => {
        const mine = ov.themes.filter((th) => query ? matching(th).length : th.watched || th.on || hasProgress(th));
        const more = query ? [] : ov.themes.filter((th) => !mine.includes(th));
        return (
            <section>
                <div className="fv-find">
                    <h2>{t.themes.title}</h2>
                    <input type="search" value={search} onChange={e=>{setSearch(e.target.value);setOpenThemes({})}}
                       aria-label={fr?"Chercher un mot ou un thème":"Search words or topics"} placeholder={fr?"Chercher un mot ou un thème":"Search words or topics"}/>
                </div>
                <p className="note">{t.themes.text}</p>
                {query&&!mine.length&&<p>{fr?"Aucun résultat.":"No results."}</p>}
                <div className="themes">{mine.map((th) => themeCard(th, false))}</div>
                {more.length > 0 && (
                    <div className="more">
                        <button type="button" className="more-head" aria-expanded={moreOpen} onClick={() => setMoreOpen((v) => !v)}>
                            <span>
                                <b>{t.themes.more}</b>
                                <small>{t.themes.moreText}</small>
                            </span>
                            <span className="more-n">{more.length}</span>
                            <span className="chev" aria-hidden="true">
                                {moreOpen ? "▴" : "▾"}
                            </span>
                        </button>
                        {moreOpen && <div className="themes">{more.map((th) => themeCard(th, true))}</div>}
                    </div>
                )}
            </section>
        );
    };

    const renderSession = () => {
        const s = ses.current!;
        const item = s.items[s.i];
        const w = item.words[0];
        const doneWords = s.items.slice(0, s.i).reduce((n, x) => n + x.words.length, 0);
        const today = s.mode === "today";
        const prompt=<div className="fv-prompt"><WordPic w={w} size="big" /><div className="prompt" lang="en">{w.en}</div></div>;
        const status = item.state.done && item.fmt !== "pairs" ? (item.state.ok ? " fp-correct" : " fp-wrong") : "";
        let body: React.ReactNode = null;
        if (item.fmt === "pairs") {
            const left=item.left!, right=item.right!;
            const links: Record<number,number>={};
            left.forEach((word,index)=>{
                if(item.matched?.[word.id])links[index]=right.findIndex(r=>r.id===word.id);
            });
            const sel=item.sel;
            body=(
                <>
                    <p className="fp-instruction">{t.session.pairsHelp}</p>
                    <PairBoard leftLang="en" locked links={links}
                        left={left.map(x=><>{x.image&&<WordPic w={x} size="small"/>}{x.en}</>)}
                        right={right.map(x=>x.fr)}
                        selected={sel?{side:sel.side==="en"?"left":"right",index:(sel.side==="en"?left:right).findIndex(x=>x.id===sel.id)}:undefined}
                        mistake={item.flash?{left:left.findIndex(x=>x.id===item.flash?.en),right:right.findIndex(x=>x.id===item.flash?.fr)}:undefined}
                        onSelect={({side,index})=>side==="left"?onPair("en",left[index].id):onPair("fr",right[index].id)}
                    />
                    {!item.state.done&&<div className="fp-footbar fp-between"><span role="status">{Object.keys(links).length} / {left.length} {fr?"paires":"pairs"}</span></div>}
                </>
            );
        } else if (item.fmt === "choice" || item.fmt === "listen") {
            const field = item.fmt === "choice" ? "fr" : "en";
            const options=item.opts!;
            body = (
                <>
                    {item.fmt === "choice" ? (
                        <>
                            <p className="fp-instruction">{t.session.choiceHelp}</p>
                            {prompt}
                        </>
                    ) : (
                        <>
                            <p className="fp-instruction">{t.session.listenHelp}</p>
                            <ListeningPlayer key={w.id} src={audioUrl(w.audio)} lang={locale} rate={rate} setRate={setRate}
                                autoStart answered={item.state.done} onStart={()=>{player.current?.pause();setPlaying(null)}}/>
                        </>
                    )}
                    <AnswerChoices key={w.id} lang={field} options={options.map(o=>o[field])} correct={options.findIndex(o=>o.id===w.id)}
                        selected={item.state.done?options.findIndex(o=>o.id===item.state.pick):undefined}
                        onChoose={i=>{item.state.pick=options[i].id;answer(options[i].id===w.id)}}/>
                </>
            );
        } else if (item.fmt === "letters") {
            body = (
                <>
                    <p className="fp-instruction">{item.extra ? t.session.lettersHelpExtra : t.session.lettersHelp}</p>
                    {prompt}
                    <div className={"slots" + status} lang="fr">
                        {item.art && <span className="art">{item.art}</span>}
                        {item.target!.map((c, k) => {
                            if (c === " ") return <span key={k} className="gap" />;
                            const f = item.filled![k];
                            return (
                                <button key={k} type="button" className={`slot ${f ? "filled" : ""}`} aria-label={(fr?"Lettre ":"Letter ")+(k+1)+(f&&f!==" "?" · "+f.c:"")} disabled={item.state.done||!f} onClick={() => onSlot(k)}>
                                    {f && f !== " " ? f.c : ""}
                                </button>
                            );
                        })}
                    </div>
                    <div className="tiles">
                        {item.tiles!.map((tile, k) => (
                            <button key={k} type="button" className="tile" disabled={!!item.used![k] || item.state.done} onClick={() => onTile(k)}>
                                {tile.c}
                            </button>
                        ))}
                    </div>
                </>
            );
        } else if (item.fmt === "write") {
            body = (
                <>
                    <p className="fp-instruction">{t.session.writeHelp}</p>
                    {prompt}
                    <form className={"write" + status} onSubmit={onWrite}>
                        <input
                            key={`${s.i}`}
                            ref={writeInput}
                            autoComplete="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            lang="fr"
                            placeholder={t.session.writePlaceholder}
                            disabled={item.state.done}
                            defaultValue={item.state.value ?? ""}
                            aria-label={t.session.writeLabel}
                        />
                        <button className="fp-action" disabled={item.state.done}>
                            {t.session.check}
                        </button>
                    </form>
                </>
            );
        }
        // Correction comme dans les exercices des leçons : encadré « Bravo. / Pas tout à fait. », puis le bouton sous un filet.
        let feedback: React.ReactNode = null;
        if (item.state.done) {
            const ok = item.fmt === "pairs" || !!item.state.ok;
            const warn = item.fmt !== "pairs" && item.state.ok ? item.state.warn : undefined;
            feedback = (
                <>
                    <div className={"fp-explain " + (ok ? "fp-correct" : "fp-wrong")} role="status">
                        <div className="fp-row">
                            {ok ? <Check size={19} /> : <X size={19} />}
                            <b>{ok ? t.session.bravo : t.session.notQuite}</b>
                        </div>
                        {item.fmt === "pairs" ? (
                            <p>{t.session.pairsDone}</p>
                        ) : (
                            <p className="fv-solution">
                                <span>
                                    {warn ? (
                                        t.session[warn](w.fr)
                                    ) : (
                                        <>
                                            {t.session.solution} <b lang="fr">{w.fr}</b>
                                        </>
                                    )}
                                </span>
                                {item.fmt !== "listen" && <SayBtn w={w} />}
                            </p>
                        )}
                    </div>
                    <div className="fp-footbar fp-between">
                        <span />
                        <button ref={nextBtn} type="button" className="fp-action fp-row" onClick={next}>
                            {t.session.next}
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </>
            );
        }
        return (
            <>
                <div className="fv-session-title">
                    <h1>{today ? t.today.title : t.free.title}</h1>
                    <p>{today ? t.session.mistake : t.session.freeNote}</p>
                </div>
                <div className="session-top">
                    <div className="progress">
                        <i style={{ width: `${(doneWords / Math.max(1, s.total)) * 100}%` }} />
                    </div>
                    <span className="count">
                        {doneWords} / {s.total}
                    </span>
                    <button type="button" className="link" onClick={quit}>
                        {t.session.quit}
                    </button>
                </div>
                <div className="fp-paper" key={s.i}>
                    <div className="fp-between">
                        <h3>{t.formats[item.fmt]}</h3>
                        {today&&<span className="fp-index">{t.session.dayPrefix(Math.min(s.stepAtStart[w.id]??0,2)+1).replace(/ · $/,"")}</span>}
                    </div>
                    {body}
                    {feedback}
                    {today&&item.fmt!=="pairs"&&!item.state.done&&<div className="stage-foot">

                            <button type="button" className="known" onClick={() => skipKnown(w.id)}>
                                {t.session.exclude}
                            </button>
                    </div>}
                </div>
            </>
        );
    };

    const renderResult = () => {
        const s = ses.current!;
        const today = s.mode === "today";
        const ids = Object.keys(s.results);
        const good = ids.filter((id) => s.results[id]).length;
        const after = (id: string) => {
            if (!today) return s.results[id] ? "" : t.result.toReview;
            const cur = st(id);
            if (cur.excluded) return t.result.excluded;
            if (saveState !== "saved") return "";
            if (cur.step >= LEARNED_STEP) return t.result.learned;
            return s.results[id] ? t.result.nextDay(cur.step + 1) : t.result.comesBack;
        };
        const note = today ? (saveState === "saving" ? t.result.saving : saveState === "error" ? t.result.error : t.result.saved) : t.result.notSaved;
        return (
            <>
                <Band color={today ? "c-blue" : "c-purple"} icon={today ? "today" : "free"} title={today ? t.today.title : t.free.title} text={note} first />
                <div className="sheet result c-blue">
                    <div className="sheet-body">
                        <h2>{t.result.score(good, ids.length)}</h2>
                        {saveState === "error" && (
                            <p className="note" role="alert">
                                {t.result.error}{" "}
                                <button type="button" className="link" onClick={save}>
                                    {t.result.retry}
                                </button>
                            </p>
                        )}
                        {s.excludedNow.length > 0 && <p className="note">{t.result.excludedNow(s.excludedNow.length)}</p>}
                        <ul className="res">
                            {ids.map((id) => {
                                const w = allWords.get(id);
                                if (!w) return null;
                                const ok = s.results[id];
                                return (
                                    <li key={id}>
                                        <span className={ok ? "i-ok" : "i-ko"}>{ok ? "✓" : "✗"}</span>
                                        <span>
                                            <b lang="fr">{w.fr}</b> <span className="w-en">· {w.en}</span>
                                        </span>
                                        {today && !isOut(st(id)) ? (
                                            <button type="button" className="link" title={t.themes.excludeTitle} onClick={() => exclude(id, true)}>
                                                {t.themes.exclude}
                                            </button>
                                        ) : (
                                            <span />
                                        )}
                                        <small>{after(id)}</small>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="today-foot" style={{ marginTop: 20 }}>
                            <button type="button" className="btn" onClick={quit}>
                                {t.result.back}
                            </button>
                            {!today && (
                                <button type="button" className="btn btn-line" onClick={() => start("free")}>
                                    {t.result.again}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className={view==="home"?"fv fv-home":view==="session"?"fv fv-session fp":"fv"} ref={topRef}>
            {view==="result"&&<h1>{t.pageTitle}</h1>}
            {view === "session" && ses.current ? renderSession() : view === "result" && ses.current ? renderResult() : (
                <>
                    {renderToday()}
                    <div id="fv-free" hidden={!freeOpen}>{freeOpen&&renderFree()}</div>
                    {renderThemes()}
                </>
            )}
        </div>
    );
}

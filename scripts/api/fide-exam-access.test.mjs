import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./load-ts.mjs";

const { toClientExam } = loadTs("app/lib/fideAccess.ts");

const exam = (extra = {}) => ({
    _id: "exam-1",
    title: "Titre réservé",
    secondaryTitle: "Titre public",
    description: "Description",
    image: { asset: { _ref: "image-1" } },
    levels: ["B1"],
    competence: "Comprendre",
    isPreview: false,
    tracks: [{ title: "Audio1", src: "secret/audio.mp3", text: "SECRET texte" }],
    responses: [{ _key: "r1", image: {}, isCorrect: true }],
    responsesB1: [{ _key: "b1", modelAnswer: "SECRET réponse" }],
    champFutur: "SECRET futur",
    ...extra,
});
const none = { hasPack: false, hasListening: false };

test("un examen verrouillé ne contient aucun contenu payant", () => {
    const json = JSON.stringify(toClientExam(exam(), none));
    for (const leak of ["SECRET", "secret/", "isCorrect", "modelAnswer", "Titre réservé"]) assert.ok(!json.includes(leak), leak);
    assert.ok(json.includes("Titre public"));
});

test("le type de carte est conservé sans le lien", () => {
    const pdf = toClientExam(exam({ competence: "Lire & Écrire", pdf: "fide-exam/lire-ecrire/1.pdf" }), none).pdf;
    const scenario = toClientExam(exam({ competence: "Parler", pdf: "/fide/scenarios/la-sante" }), none).pdf;
    assert.equal(pdf, "locked");
    assert.equal(scenario, "locked-scenarios");
});

test("le pack, la permission écoute et les aperçus gardent le contenu complet", () => {
    const full = exam();
    assert.equal(toClientExam(full, { hasPack: true, hasListening: false }), full);
    assert.equal(toClientExam(full, { hasPack: false, hasListening: true }), full);
    const preview = exam({ isPreview: true });
    assert.equal(toClientExam(preview, none), preview);
});

test("la permission écoute ne débloque pas les autres épreuves", () => {
    const locked = toClientExam(exam({ competence: "Parler", pdf: "/fide/scenarios/la-sante" }), { hasPack: false, hasListening: true });
    assert.equal(locked.pdf, "locked-scenarios");
    assert.equal(locked.tracks.length, 0);
});

# Le fichier `exam.json`

Un dossier par examen : `fide-work/comprendre/<NN>-<NIVEAU>-<slug-court>/exam.json` (NN = numéro dans `SUIVI.md` ;
un nouvel examen prend le numéro suivant, à partir de 89, et sa ligne dans le tableau).

Les outils créent ensuite ces dossiers et fichiers :

- `raw/` : les images brutes ;
- `final/` : les images finales (`image.png`, et `q1-1.png` … `q3-3.png` en A1-A2) ;
- `audio-raw/` : les prises brutes ;
- `audio/` : les 7 MP3 finaux ;
- `images-log.json`, `voices-log.json` : les journaux ;
- `apercu.html` : l'aperçu pour Nicolas ;
- `backup-<base>-<date>.json` : la version d'avant, gardée par `push.mjs`.

## Squelette A1 / A2

```json
{
  "n": 89,
  "level": "A2",
  "title": "Santé",
  "description": "Prendre rendez-vous chez le dentiste",
  "ids": { "startfrenchnow": "<_id en ligne complet>", "production": "<_id de test complet>" },
  "status": "texte proposé, en attente de Nicolas",
  "voices": { "examiner": "prof", "speaker": "marie" },
  "tracks": [
    { "id": "situation", "title": "Situation",  "voice": "examiner", "text": "Mme Keller appelle le cabinet du dentiste. L’assistante lui répond." },
    { "id": "q1",        "title": "Question 1", "voice": "examiner", "text": "Quel jour est-ce que Mme Keller a rendez-vous ?" },
    { "id": "a1",        "title": "Audio 1",    "voice": "speaker",  "text": "…" },
    { "id": "q2",        "title": "Question 2", "voice": "examiner", "text": "…" },
    { "id": "a2",        "title": "Audio 2",    "voice": "speaker",  "text": "…" },
    { "id": "q3",        "title": "Question 3", "voice": "examiner", "text": "…" },
    { "id": "a3",        "title": "Audio 3",    "voice": "speaker",  "text": "…" }
  ],
  "answers": {
    "q1": ["jeudi (correct, fin)", "lundi (entendu, docteur absent)", "mardi (entendu, complet)"],
    "q2": ["…", "…", "…"],
    "q3": ["…", "…", "…"]
  },
  "characters": {
    "keller": "Mme Keller, a pleasant, well-groomed, attractive everyday woman in her fifties with a friendly face, natural and believable, not a fashion model: …"
  },
  "images": [
    { "id": "image", "size": "1536x1024", "prompt": "A single scene … {keller} … No calendar, no money, no text. Compact cut-out vignette." },
    { "id": "q1", "size": "3072x1024", "split": 3, "prompt": "A row of three identical tear-off wall calendar pages side by side, each centred in its own third of the picture, with wide empty space between them … Page 1 (left): JEUDI. Page 2 (centre): LUNDI. Page 3 (right): MARDI. No other text." },
    { "id": "q2", "size": "3072x1024", "split": 3, "refs": ["image"], "prompt": "… The same woman as in the reference image in all three: {keller}. Vignette 1 (left): … (bonne réponse) …" },
    { "id": "q3", "size": "3072x1024", "split": 3, "prompt": "…" }
  ]
}
```

Remarques sur les champs :

- **`ids`** :
  - Pour un examen existant, `ids.startfrenchnow` vient de `source-startfrenchnow.json`. `push.mjs` retrouve
    `ids.production` tout seul en comparant les textes ; s'il échoue, mets-le à la main.
  - Pour un nouvel examen, laisse `ids` vide : `nouveau-doc.mjs` le remplit, avec le même identifiant dans les deux bases.
- **`title`** : un des 11 thèmes FIDE. **`description`** : le scénario officiel.
- **`answers`** n'est lu par aucun outil. C'est la trace des choix : bonne réponse, sa place dans l'audio, et l'origine
  de chaque piège. Le premier élément est toujours la bonne réponse, comme la vignette 1.
- **`voices.speaker`** : une clé de `gen-voices.mjs` (`marie`, `audrey`, `victoire`, `peter`, `guillaume`, `clement`,
  `waul`, `kevan`, `david`). Varie d'un examen à l'autre.
- **`delivery`** (facultatif) : une consigne de lecture propre à une piste, par exemple `{ "a2": "[…]" }`. Ne l'utilise
  pas : les consignes par défaut sont les bonnes, et un `delivery` laissé là empêche de profiter des réglages suivants.
- **Prompts d'images** : en anglais. Le style commun est ajouté par l'outil. Décris ce qui ne doit **pas** apparaître
  dans l'image générale.

## Différences en B1

- Pas de `q1`/`q2`/`q3` dans `images` : seulement `image`.
- `answers` est inutile. À la place :

```json
"responsesB1": [
  {
    "modelAnswer": "Il doit apporter une attestation de son employeur.",
    "correctIf": "l’étudiant parle d’un papier, d’une lettre ou d’un document de son patron ou de son entreprise",
    "partialIf": "l’étudiant dit seulement qu’il doit apporter un document, sans dire lequel",
    "incorrectIf": "l’étudiant parle de son passeport ou de ses fiches de salaire"
  },
  { "modelAnswer": "…", "correctIf": "…", "partialIf": "…", "incorrectIf": "…" },
  { "modelAnswer": "…", "correctIf": "…", "partialIf": "…", "incorrectIf": "…" }
]
```

`push.mjs` refuse d'envoyer un B1 si un de ces douze champs est vide.

## `status` (texte libre, repris dans `SUIVI.md`)

Une formulation par étape :

1. « texte proposé, en attente de Nicolas »
2. « texte validé par Nicolas (date) »
3. « texte et images faits, voix à faire »
4. « dans la base de test (date), à relire par Nicolas »
5. « en ligne (date) »

Légende du tableau de `SUIVI.md` : — à faire · 🔍 analysé · ✍️ texte validé · 🖼️ images faites · 🔊 voix faites ·
🧪 dans la base de test · ✅ en ligne.

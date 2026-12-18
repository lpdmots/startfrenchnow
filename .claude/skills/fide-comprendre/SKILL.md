---
name: fide-comprendre
description: Créer, refaire ou corriger une compréhension orale FIDE (épreuve « Comprendre », A1, A2 ou B1) du Pack FIDE - situation, 3 questions et 3 audios, pièges, images de réponses (A1-A2) ou réponses écrites notées par l'IA (B1), voix ElevenLabs (examinateur = voix de Yohann), puis base de test et, avec accord, base en ligne - avec les outils de fide-work/comprendre/outils. À utiliser dès qu'on demande d'écrire, rénover, revoir, réenregistrer ou mettre en ligne un examen « Comprendre » (document Sanity fideExam), même si le mot « compréhension » n'est pas dit (ex. « refais l'audio du n° 12 », « ajoute un examen A2 sur la poste »).
---

# Compréhension orale FIDE (« Comprendre »)

Un examen « Comprendre » = **une situation et 3 questions**, chacune suivie d'un audio. Sur le site, c'est un document
Sanity `fideExam` (`competence: "Comprendre"`), avec 7 pistes dans cet ordre :

| Piste | Voix | Contenu |
|---|---|---|
| Situation | examinateur | 1 à 3 phrases qui posent la scène et nomment le personnage |
| Question 1 | examinateur | la question, posée **avant** l'audio |
| Audio 1 | personnage | le texte à comprendre |
| Question 2, Audio 2, Question 3, Audio 3 | idem | |

La réponse dépend du niveau :

- **A1 et A2** : le candidat montre **1 image sur 3**. `responses` contient 9 images (3 par question).
- **B1** : le candidat **répond à l'oral**, sans image. Une IA note sa réponse (1, 0,5 ou 0) d'après `responsesB1`.

Le travail se fait dans `fide-work/comprendre/` : contenu payant, local, **exclu de git, ne jamais le commiter**.
Le suivi des 88 examens existants est dans `fide-work/comprendre/SUIVI.md`, et chaque examen a son dossier
`NN-NIVEAU-slug/` (ex. `36-A2-etat-des-lieux/`). Ces dossiers sont les meilleurs modèles : avant d'écrire, ouvre l'`exam.json`
et le `rapport.md` de deux examens du même niveau.

## Règles à ne jamais enfreindre

- **Base de test d'abord** : le dataset Sanity `production`, utilisé en local. La **base en ligne** (`startfrenchnow`)
  seulement quand Nicolas le dit dans le chat, pour les examens qu'il a nommés.
- Les deux bases ont **des identifiants différents** pour un même examen : `exam.json` garde `ids.startfrenchnow` et
  `ids.production`. Vérifie qu'aucun autre examen n'a déjà le même document de test (deux examens « Acheter un bon cadeau »
  partageaient un seul document de test : envoyer le second aurait écrasé le premier).
- Ne jamais reprendre un texte d'une épreuve officielle FIDE. Écrire des situations originales.
- Voix de l'examinateur = **voix clonée de Yohann** (accord donné). Ne pas l'utiliser pour autre chose.
- **Pas de découpage** de l'audio pour allonger les pauses : Nicolas trouve le son haché. Seuls permis : les balises
  `[pause]` dans le texte envoyé, des phrases courtes, et un léger ralenti uniforme (0,93 au plus fort).
- Toujours vérifier un audio par **transcription** avant de l'accepter (la voix répète ou saute parfois une phrase).
- Les crédits ElevenLabs sont **partagés** avec les pages de leçons (autre session) : annonce un budget, garde une marge
  (le compteur se met à jour avec retard) et préviens Nicolas avant de le dépasser nettement.
- Écrire en français partout (fichiers, rapports, messages à Nicolas).

## Les attendus par niveau

Mesurés sur les épreuves officielles 2023 (`/Users/nicou/Projets/hyperframes-shorts/source-assets/fide/epreuve-comprendre.md`).

| | A1 | A2 | B1 |
|---|---|---|---|
| Mots par audio | **25 à 35** (viser 28-33) | **30 à 45** (viser 34-42) | **35 à 55** (viser 42-52) |
| Durée officielle | 14,5 à 18 s | 19 à 23 s | 16 à 22 s |
| Débit officiel | 105 à 120 mots/min | 110 à 140 | 135 à 165 |
| Débit accepté par Nicolas | jusqu'à ~145 | jusqu'à ~155 | 130 à ~170 |
| Diction | lente et distincte | relativement lente, claire | articulée, presque naturelle |
| Réponse | 1 image sur 3 | 1 image sur 3 | à l'oral, notée par l'IA |
| Information cherchée | un fait : lieu, jour, prix, objet, action | un fait parmi plusieurs proches, avec condition ou étape | cause, condition, exception, délai, avis |
| Difficulté | réponse **assez évidente** | réponse **plus cachée** | réponse parfois **implicite** |

On compte les mots en blocs séparés par des espaces qui contiennent une lettre ou un chiffre (« d’informatique » = 1 mot).

### A1 : évident, avec au plus un piège léger

- Phrases très courtes (5 à 10 mots), présent, vocabulaire du quotidien, nombres simples.
- **Au plus un piège léger par question**. Exemples : « Pas pour faire des photos… juste pour appeler » ; un nombre
  entendu pour autre chose (les heures d'ouverture à côté du jour du rendez-vous) ; « maintenant » contre « ensuite ».
- En général, au moins une mauvaise image correspond à quelque chose qu'on entend. Une image jamais entendue est permise.

### A2 : réponse plus cachée, un vrai piège par question

- Phrases plutôt courtes, passé composé, futur proche, « il faut », « pouvoir/devoir », connecteurs simples
  (mais, alors, parce que, d’abord, ensuite).
- **Chaque question a un vrai piège**, souvent deux éléments entendus en concurrence. Les deux mauvaises images
  correspondent en général à des choses entendues.
- La bonne réponse reste **certaine** à l'écoute : pas d'ambiguïté, pas de déduction (l'implicite, c'est le B1).

### B1 : implicite possible, réponse orale

- Conditionnel, subjonctif courant, « il vaut mieux », « à cause de / grâce à », « sinon », « par contre ».
- La réponse peut demander **une déduction simple** (« vous n’aurez plus besoin de prendre le bus pour venir au travail »
  → on lui prête un vélo, une voiture…), une règle avec son exception, une cause, un but, un délai, une comparaison.
- Elle doit rester certaine pour un auditeur attentif et pouvoir se dire **en une phrase courte**.
- Pièges : deux ou trois éléments en concurrence, comme en A2, et souvent une fausse piste explicite
  (« le parking, on l’a déjà agrandi l’an dernier »).

## Ce qui fait une bonne compréhension

Le catalogue complet des pièges, avec des exemples inventés, est dans `references/pieges.md`.

1. **Place de la réponse variée** entre début, milieu et fin sur les trois audios. Éviter qu'elle tombe souvent dans
   la première phrase, sans tomber dans l'excès inverse : pas toujours à la fin non plus.
2. **Piège adapté au niveau** : léger en A1, vrai piège en A2, déduction ou fausse piste en B1.
3. **Questions simples, jamais d'inversion** (« propose-t-il ») : « Où… ? Qu’est-ce que… ? Quel jour est-ce que… ?
   Combien… ? À quelle heure… ? ». En A1 et A2, pas de « Pourquoi ». En B1, « Pourquoi… ? » et « Comment… ? » sont permis,
   toujours sans inversion. Une question = une seule information attendue.
4. **Une seule personne parle** dans chaque audio : celle qui s'adresse au personnage (employé, voisine, message vocal,
   annonce). Les épreuves officielles n'ont qu'une voix par audio.
5. **Contexte suisse** : francs, CHF, communes et gares suisses (Lausanne, Sion, Neuchâtel, Bienne…), régie, commune, ORP.
6. **Personnages variés** : nouveaux noms (vérifier ceux déjà pris avec
   `grep -ho '\(M\.\|Mme\|Monsieur\|Madame\) [A-ZÉ][a-zéèçëï]*' fide-work/comprendre/*/exam.json | sort -u`),
   hommes et femmes, âges et origines variés.
7. **Thème et scénario FIDE** gardés (`title` = un des 11 thèmes, `description` = le scénario officiel), mais situation
   réécrite librement. Si plusieurs examens ont le même scénario (6 × « Chercher et louer un appartement » en A2), les
   situations doivent être nettement différentes entre elles **et** par rapport aux autres niveaux.
8. **Sujets délicats sobres** (santé, urgences, sage-femme, dettes) : rendez-vous, conseils simples, rien d'impressionnant.
9. **Phrases courtes** : elles donnent des pauses naturelles et ralentissent la voix sans découpage.

Les 11 thèmes (`title`) : Achats · Administration · Cours de formation · Enfants · Logement · Médias et loisirs · Mobilité ·
Poste, banque et assurances · Recherche d’emploi · Santé · Travail. Clubs, sport et loisirs vont dans « Médias et loisirs ».

## Images

Le style vient des shorts FIDE (projet `hyperframes-shorts`) : illustration de livre d'images type autocollant, contour
encre bleu marine, fond transparent. `gen-images.mjs` l'ajoute tout seul : ne le répète pas dans les prompts.

- `image` (toujours) : 1536x1024, la scène de la situation. **Elle ne doit révéler aucune réponse** : écris dans le prompt
  ce qui ne doit pas apparaître (« no calendar, no money, no document, no text »).
- `q1`, `q2`, `q3` (**A1 et A2 seulement**) : 3072x1024, `"split": 3`, trois vignettes côte à côte sur une seule image,
  découpées ensuite (c'est moins cher que trois images).
  - **La vignette 1 (gauche) est toujours la bonne réponse** : le site mélange l'ordre.
  - Même famille d'images, même échelle, une seule idée qui change.
  - Texte seulement si nécessaire (jour, prix, heure, enseigne), en MAJUSCULES courtes, et préciser « No other text ».
    Pour un jour, des pages de calendrier avec le nom du jour plutôt que des cases à compter.
- Personnages décrits une fois dans `characters` (« a pleasant, well-groomed, attractive everyday … with a friendly face,
  natural and believable, not a fashion model » + peau, cheveux, vêtements précis) et appelés par `{clé}`.
  Ajouter `"refs": ["image"]` quand le personnage de l'image générale revient dans les vignettes.
- **B1** : seulement `image`.

Contrôle obligatoire : compose une planche avec sharp (`require('/Users/nicou/Projets/start-french-now/node_modules/sharp')`)
avec `final/image.png` et `final/q1-1.png` … `q3-3.png`, et regarde-la. Vérifie :

- les textes écrits sont justes ;
- les trois choix sont bien distincts, avec la bonne réponse en vignette 1 ;
- le personnage est le même d'une image à l'autre ;
- aucune vignette ne contient de morceau d'une autre ;
- l'image générale ne donne aucun indice.

En cas de défaut, corrige le prompt et relance seulement cette image (`--force`), 2 reprises au plus.

## Voix

ElevenLabs, modèle `eleven_v4`, langue `fr`. `gen-voices.mjs` fait tout le réglage :

- **Examinateur** (situation + 3 questions) : voix `prof` (Yohann), en un seul appel séparé par `[long pause]`, puis
  découpé aux silences.
- **Audios** : `exam.voices.speaker`. **Pas de voix par défaut** : varier d'un examen à l'autre, selon le personnage qui parle.
- Consigne de lecture lente envoyée en tête du texte, et `[pause]` ajouté entre les phrases. `eleven_v4` ignore le
  réglage `speed` et les balises `<break>`. Les consignes « natural pace » ou « slowly and clearly » donnaient 160 à 200
  mots/min : c'est pour ça que les trois niveaux utilisent maintenant la consigne lente.
- Silences du début et de la fin coupés, puis léger ralenti uniforme si le débit dépasse la cible, jamais sous 0,93 (A1),
  0,95 (A2) ou 0,97 (B1). Nicolas a validé ce réglage : 0,82 sonnait trop ralenti, et il a préféré 0,93 à 0,87.
- Chaque audio est transcrit (whisper-1, confirmé par gpt-4o-transcribe en cas d'écart, nombres ignorés) ; si des mots
  manquent ou se répètent, nouvelle prise, 3 au plus.

| Clé | Voix | Remarque |
|---|---|---|
| `marie` | femme | la plus lente, sûre en A1 |
| `audrey`, `victoire` | femmes | |
| `jane` | femme jeune | **la plus rapide** : à éviter |
| `clara` | femme | petit accent canadien : **ne pas utiliser** |
| `claire` | femme | trop rapide : ne pas utiliser |
| `peter` | homme jeune | accent suisse romand, plutôt lent |
| `guillaume`, `clement`, `waul`, `kevan` | hommes | |
| `david` | homme âgé | |

Débit trop rapide après réglage : **une seule** nouvelle prise, puis changer de voix si besoin (une autre voix
coûte trois audios). Une phrase de l'examinateur à plus de ~165-170 mots/min : la relire seule avec
`question-seule.sh` ; si elle reste rapide, mettre un complément en tête suivi d'une virgule
(« Cette semaine, où est-ce que la réunion a lieu ? », « Dans la cuisine, qu’est-ce qui est cassé ? »).

Deux comptes ElevenLabs avec les mêmes voix : `ELEVENLABS_API_KEY_2` (pris par défaut, renouvelé le 16 du mois) et
`ELEVENLABS_API_KEY` (`ELEVEN_KEY=1`, renouvelé le 19). Un examen coûte environ 1 000 à 1 300 crédits, plus les reprises.
`node fide-work/pilotes/credits.mjs` affiche les deux compteurs.

## B1 : les réponses écrites

`responsesB1` = 3 objets (un par question), **les quatre champs remplis**. L'IA les lit dans ce prompt
(`app/serverActions/fideExamActions.ts`) :
« 1 pour une réponse juste similaire à "{modelAnswer}". Où encore si {correctIf}. 0.5 pour une réponse approximative si
{partialIf}. 0 pour une réponse fausse : {incorrectIf}. » Écris chaque champ pour qu'il s'insère dans cette phrase :

- `modelAnswer` : la réponse attendue, une phrase courte et complète (« Il doit apporter une attestation de son employeur. »).
- `correctIf` : les autres formulations justes, en commençant par « l’étudiant… » (« l’étudiant parle d’un papier, d’une
  lettre ou d’un document de son patron »). Le corrigé officiel accepte un fragment : pas besoin de phrase complète.
- `partialIf` : la réponse incomplète précise (« l’étudiant dit seulement qu’il doit apporter un document, sans dire lequel »).
- `incorrectIf` : les pièges entendus (« l’étudiant parle de son passeport ou de ses fiches de salaire »).

## La chaîne de travail

Tout se lance depuis `/Users/nicou/Projets/start-french-now`. Outils dans `fide-work/comprendre/outils/` :

| Étape | Commande | Payant |
|---|---|---|
| 1. Écrire `exam.json` | voir `references/exam-json.md` | non |
| 2. Nouvel examen seulement : créer le document | `node …/nouveau-doc.mjs <dossier> production` | non |
| 3. Images | `node …/gen-images.mjs <dossier> [ids] [--force]` | oui (OpenAI) |
| 4. Planche de contrôle des images | sharp, voir ci-dessus | non |
| 5. Voix | `node …/gen-voices.mjs <dossier> [ids] [--force\|--post] 2>&1 \| grep -v monotonic` | oui (ElevenLabs) |
| 6. Phrase d'examinateur trop rapide | `cd fide-work/comprendre && bash outils/question-seule.sh <dossier> q2` | oui |
| 7. Aperçu pour Nicolas | `python3 …/apercu.py <dossier>` | non |
| 8. Base de test | `node …/push.mjs <dossier> production` | non |
| 9. Base en ligne (accord de Nicolas) | `node …/push.mjs <dossier> startfrenchnow` | non |
| 10. Correction (phrase-clé, piège) | `node …/cles.mjs <dossier> production` (puis `startfrenchnow` avec accord) | non |

Remarques sur ces étapes :

- **`--post`** refait le réglage du débit et le contrôle à partir des prises déjà payées, sans nouvel appel.
- **`finir-voix.sh <dossier>`** (depuis `fide-work/comprendre`) enchaîne les étapes 5 à 8.
- **`push.mjs`** fait quatre choses :
  - il sauvegarde l'ancienne version (`backup-<base>-<date>.json`) ;
  - il envoie les audios sur S3, sous `fide-exam/comprendre/<niveau>/v2/<id en ligne>-<1..7>.mp3` (une seule copie pour
    les deux bases, les anciens fichiers restent) ;
  - il envoie les images dans Sanity ;
  - il met à jour les pistes, `responses` ou `responsesB1`, et l'image.
- **Nouvel examen en ligne** : `nouveau-doc.mjs <dossier> startfrenchnow --accord-nicolas`, puis l'étape 9.
- **`cles.mjs`** écrit, sur chaque piste « Audio N », ce que la correction affiche (depuis le 17.12.2026) : `keyPhrase`
  (passage qui donne la réponse, souligné), `keyWord` (mot décisif dans ce passage, surligné) et `trap` (le piège en
  une phrase, `**gras**` permis). Il les lit dans le champ `cles` d'`exam.json` (`{"a1": {…}, "a2": {…}, "a3": {…}}`) et
  refuse une phrase-clé qui n'est pas une copie exacte du texte. Exemples : examens n° 1 et n° 67.
- Écrire `<dossier>/rapport.md` (10 lignes au plus) : ce qui a changé et pourquoi, bonnes réponses et pièges, voix,
  débits, problèmes éventuels.

### Rénover un examen existant

1. Retrouver le texte d'origine dans `fide-work/comprendre/source-startfrenchnow.json` (par `_id`).
2. Juger :
   - niveau : vocabulaire, longueur, débit ;
   - intérêt : réponse trop évidente ou trop tôt, pièges, questions avec inversion ;
   - images : lisibles, et pas de mauvaise réponse jamais entendue quand un piège serait possible.
3. Proposer un texte et le faire valider par Nicolas, sauf s'il a dit de tout faire d'un coup.
4. Suivre la chaîne, puis mettre à jour la ligne de l'examen dans `SUIVI.md`.

### Plusieurs examens d'un coup

Nicolas accepte des sous-agents, **3 au plus en même temps**, avec mise directe en base de test et relecture à la fin
du niveau. Donne à chacun :

- ses examens (numéro, `_id` complet, intitulé) ;
- les situations à ne pas reprendre ;
- un dossier temporaire à son nom ;
- la consigne de lire ce skill.

Après eux, **vérifie tout toi-même** (base, transcriptions, débits, images) : ne te fie pas à leurs rapports.

## Vérification avant de dire « fini »

- [ ] 25-35 / 30-45 / 35-55 mots par audio selon le niveau ; débits dans les limites acceptées.
- [ ] Réponse à des places variées ; piège adapté au niveau ; bonne réponse certaine.
- [ ] Questions sans inversion ; une information par question.
- [ ] Transcription de chaque audio conforme (pas de phrase répétée ni sautée).
- [ ] Images contrôlées sur planche ; vignette 1 = bonne réponse ; image générale sans indice.
- [ ] B1 : les quatre champs de `responsesB1` remplis pour chaque question.
- [ ] Dans la base visée, relue après l'envoi :
  - 7 pistes avec les nouveaux `src` (`/v2/`) et les bons textes ;
  - 9 réponses avec `isCorrect` vrai pour la 1re, 4e et 7e, ou les 3 `responsesB1` ;
  - l'image générale, et le bon thème.
- [ ] Les audios se chargent depuis CloudFront (`NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME` + `src`, réponse 200 audio/mpeg).
- [ ] `SUIVI.md` à jour : état, voix utilisée, date.
- [ ] Rien commité depuis `fide-work/`.

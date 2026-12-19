---
name: fide-lecon
description: Créer ou refaire la page de leçon d'une vidéo du Pack FIDE (document Sanity « Leçon FIDE » sous la vidéo) - chapitres, résumé, mots clés avec audio, exercices, cartes, images, sous-titres FR - dans la base de test, avec les outils de fide-work/pilotes. À utiliser dès qu'on demande d'écrire, compléter ou corriger la page d'une leçon FIDE (un slug de fide-work/outils/lecons.json).
---

# Page de leçon FIDE

Une leçon = une vidéo du Pack FIDE. Sous la vidéo, la page montre :

- des **chapitres** ;
- un **résumé** ;
- des **mots clés** avec audio ;
- des **exercices** ;
- des **cartes**.

Tout cela vient d'un document Sanity `fideLesson-<slug>`. On l'écrit à partir d'un fichier de contenu, avec les outils de `fide-work/pilotes/`. Ce dossier est local, exclu de git, et contient du contenu payant.

Les 3 pilotes servent de modèles. Prends celui qui ressemble le plus à ta leçon et copie sa structure, pas son texte :

| Sorte de leçon | Modèle |
|---|---|
| grammaire | `fide-work/pilotes/contenu/le-passe-compose.mjs` |
| vocabulaire | `fide-work/pilotes/contenu/decrire-un-logement.mjs` (avec images) |
| dialogue ou situation | `fide-work/pilotes/contenu/prendre-reporter-annuler-un-rendez-vous.mjs` (dialogue à 2 voix) |

La sorte de chaque leçon est dans `fide-work/transcriptions/README.md`.

## Règles à ne jamais enfreindre

- **Écrire seulement dans la base de test** : le dataset Sanity `production`.
  - Le dataset `startfrenchnow` est le site en ligne : lecture seule.
  - Les outils refusent d'écrire ailleurs.
- **Ne rien commiter, ne rien pousser, ne rien publier ailleurs.**
- Ne jamais reprendre un texte, une image ou un nom de personnage des documents officiels FIDE (© SEM). Les dialogues et les exemples sont inventés pour la page.
- Ne jamais présenter un score comme une note FIDE.
- Pas d'exercice « comme à l'examen » : c'est le rôle des examens blancs.
- Sur S3/CloudFront, un fichier déjà envoyé n'est **jamais remplacé**, car le cache dure un an. Pour corriger un audio, il faut lui donner un autre nom.
- Avant de tester des audios dans le navigateur, **couper le son de la page**. Ensuite, contrôler la lecture par le réseau ou par le code, pas à l'oreille.

## Ce que doit contenir la page

- **Chapitres FR/EN.** Ils sont tirés de la transcription, avec le minutage `mm:ss`. Un chapitre par vrai changement de sujet, en général toutes les 1 à 4 minutes.
- **Résumé.**
  - Entre 150 et 300 mots, en points courts, en français A2. Une leçon d'exercices peut en avoir moins.
  - Pas de partie « Comment travailler avec cette vidéo » : elle est inutile.
  - Le prof parle à la première personne : « Je vous conseille… », jamais « le prof conseille ».
  - Dans la version EN, les exemples restent en français.
  - Les mots difficiles reçoivent une traduction au toucher : `[mot|english]`.
- **Schémas, tableau, encadrés.** Seulement s'ils aident, et sans en abuser :
  - `callout` de sorte `exam`, `tip` ou `warning` ;
  - `table` : les exemples restent en français ; une case de libellé s'écrit `["Payer", "Paying"]` pour être traduite dans la version anglaise. ;
  - `steps` ;
  - `timeline` ;
  - `dialogue` (à 2 voix, avec une liste de lecture audio).
- **Mots clés.**
  - Aucun nombre imposé : on prend ce qui sert à la leçon, parfois 5, parfois 40. Ne jamais forcer.
  - Chaque mot a son article, une traduction EN et une phrase d'exemple.
  - Les phrases toutes faites sont bienvenues.
  - Les mots courts sont lus **dans leur phrase d'exemple** (`readsExample: true`), sinon le « un » se perd.
  - `card: true` met le mot dans les cartes.
- **Exercices.**
  - Ils sont choisis parmi 5 sortes : `listen`, `fill`, `order`, `match`, `truefalse`.
  - Chaque question a une explication courte, FR et EN.
  - `fill` : exactement un `___` par phrase. Toutes les cases d'un exercice ont la même largeur, réglée sur la réponse la plus longue : 22 lettres au plus.
  - `match` : 6 paires au plus.
  - `truefalse` : chaque question porte sur la vidéo, avec l'heure `mm:ss` pour revoir le passage.
  - **Pas d'exercice trop facile.** L'élève doit comprendre ou produire quelque chose. Si on peut répondre juste sans comprendre la phrase, l'exercice est à refaire.
    - `listen` : pas deux phrases presque identiques où il suffit de repérer un son (« Nous prenons » ou « Nous prenions »). Faire écouter un court passage de 2 ou 3 phrases, puis proposer 3 choix. Les choix reformulent avec d'autres mots, et les mauvais reprennent un détail entendu, mais au mauvais moment ou avec la mauvaise personne.
    - `match` : la réponse ne doit pas se trouver en repérant le même mot des deux côtés.
    - `truefalse` : pas de phrase absurde, mais une erreur que l'élève pourrait vraiment faire.
  - **Grammaire : l'élève écrit la forme apprise dans la leçon**, pas une étape intermédiaire. Pour l'imparfait, il écrit l'imparfait ; le présent avec « nous » va dans l'explication. Prendre aussi des verbes qui ne sont pas dans la vidéo.
  - **Une seule bonne réponse.** Avant d'écrire la leçon, essayer les autres réponses possibles. Une réponse correcte en français ne doit jamais être comptée fausse.
    - `order` : un seul ordre possible. Éviter les compléments qui se déplacent (« avec ma sœur », « tous les matins ») : la ponctuation ne suffit pas à fixer leur place.
    - `fill` : mettre toutes les réponses correctes dans `answers`.
- **Images.** Seulement des illustrations utiles (un objet difficile à décrire). Elles suivent un seul style sobre et sont affichées en 3:2.
- **Sortes de leçons particulières.**
  - Leçon d'exercices : des exercices interactifs, avec le corrigé.
  - Scénario type : la méthode et les phrases clés, **sans cartes** (`cards: { show: false, shuffle: false }`).

## Le déroulé

Les commandes se lancent depuis la racine du projet.

### 1. Comprendre la leçon

```bash
node fide-work/pilotes/demarrer.mjs <slug>
```

- Cette commande donne le post, la vidéo, la sorte de leçon, la transcription, et dit si une page existe déjà.
- Lis toute la transcription : `fide-work/transcriptions/<slug>.txt`.
- Extrais les images de la vidéo, puis regarde les planches avec Read :

```bash
bash fide-work/pilotes/images-video.sh <slug>
```

  Le prof montre souvent des documents à l'écran qui ne sont pas dans la transcription.
- **Piège principal :** quand le prof lit une phrase à trous avec le verbe à l'infinitif, la transcription l'a conjugué à sa place. Vérifie toujours sur les images.

### 2. Écrire le contenu

- Écris le fichier `fide-work/pilotes/contenu/<slug>.mjs` en copiant la structure du modèle.
- **Mini-balisage :**
  - `«…»` : une phrase en français ;
  - `[mot|english]` : une traduction au toucher ;
  - `**gras**`.
- Le champ `key` d'un exercice doit rester **stable**, car les scores des élèves sont rangés par clé.
- Contrôle le résultat (gratuit) :

```bash
node fide-work/pilotes/verifier.mjs <slug>
```

  Cette commande compte les mots du résumé, les audios et les cartes.

### 3. Les images (si utile)

1. Écris les consignes dans `fide-work/pilotes/images/<slug>/exam.json`. Copie le format et le style de `images/decrire-un-logement/exam.json` : 3 objets par image de 3072x1024, découpée en 3.
2. Génère les images (payant : environ 0,05 USD par image) :

   ```bash
   node fide-work/comprendre/outils/gen-images.mjs fide-work/pilotes/images/<slug>
   ```

3. Regarde les images dans `final/` et refais celles qui ne vont pas.
4. Mets chaque image dans un cadre 3:2 :

   ```bash
   node fide-work/pilotes/images/cadre.mjs <slug>
   ```

5. Écris `images/<slug>/carte.json` (`{ "<id du mot>": "<fichier sans .png>" }`), puis envoie les images :

   ```bash
   node fide-work/pilotes/images/envoyer.mjs <slug>
   ```

6. Dans le contenu, ajoute `{ img: "<id du mot>" }` au mot.

### 4. Les audios (ElevenLabs, payant)

- Note le compteur avant de commencer :

  ```bash
  node fide-work/pilotes/credits.mjs
  ```

- Regarde d'abord ce qui sera généré, puis lance la génération :

  ```bash
  node fide-work/pilotes/audio.mjs <slug> --dry
  node fide-work/pilotes/audio.mjs <slug>
  ```

- **Budget :** environ 0,44 crédit par caractère, soit environ 1 000 crédits pour une leçon moyenne.
  - Il y a 2 comptes. L'outil prend le compte 1 s'il a assez de crédits, sinon le compte 2 (`ELEVENLABS_API_KEY_2`), tout seul.
  - Si aucun des deux ne suffit, **arrête-toi et demande**.
  - Les voix sont la voix clonée du prof (« prof ») et Clara pour l'autre rôle des dialogues. Yohann a donné son accord pour sa voix : ne pas reposer la question.
- Contrôle chaque audio par une transcription (OpenAI, quelques centimes) :

  ```bash
  node fide-work/pilotes/controle.mjs <slug>
  ```

  Il faut 0 différence. Sinon, corrige ou refais l'audio, sous un nouveau nom.
- Envoie les audios sur S3. L'envoi refuse ce qui n'a pas passé le contrôle :

  ```bash
  node fide-work/pilotes/envoyer-audios.mjs <slug>
  ```

- Note le compteur après :

  ```bash
  node fide-work/pilotes/credits.mjs
  ```

  Si d'autres chats génèrent en même temps, compte plutôt les caractères de `audio/<slug>/log.json`.

### 5. Écrire la leçon dans la base de test

```bash
node fide-work/pilotes/ecrire.mjs <slug>
```

- Cette commande fait un `createOrReplace` de `fideLesson-<slug>`, avec `isTest: false`.
- Relance-la après chaque correction du contenu.

### 6. Les sous-titres français

1. Relis le brouillon `fide-work/transcriptions/<slug>.vtt` en le comparant à la vidéo et à ses images.
2. Écris les corrections dans `fide-work/pilotes/sous-titres/corrections/<slug>.json`, sous la forme `[["texte fautif", "texte juste"], …]`.
   - Le texte fautif doit apparaître une seule fois, tel quel.
   - Les passages où le prof parle anglais restent tels quels.
   - Un mot dont tu n'es pas sûr est remplacé par « … », jamais inventé.
3. Applique les corrections, puis lis `<slug>-corrections.txt` :

   ```bash
   python3 fide-work/pilotes/sous-titres/corriger.py <slug>
   ```

4. Envoie les sous-titres. La commande remplit aussi `mainVideo.subtitleFr` sur le post de test :

   ```bash
   node fide-work/pilotes/sous-titres/envoyer.mjs <slug>
   ```

### 7. Vérifier dans le navigateur

- Ouvre `http://localhost:3000/fr/fide/videos/<slug>` avec `preview_start`. Si un `next dev` tourne déjà dans ce dossier, ouvre son adresse au lieu d'en lancer un autre.
- Coupe le son de la page.
- Connecte-toi avec le compte d'élève de test : `fide-work/outils/etape3/compte-test.md`. Ne répète pas le mot de passe dans le chat.
- Vérifie la page sur ordinateur et sur téléphone, en FR et en EN. L'anglais s'ouvre avec le drapeau en bas à droite ; son adresse n'a pas de `/en`.
- Contrôle :
  - le résumé, avec la traduction au toucher ;
  - les mots, avec les audios et les images ;
  - **chaque exercice**, avec une bonne et une mauvaise réponse, en se demandant : est-ce trop facile ? une autre réponse est-elle possible ? ;
  - les cartes ;
  - les chapitres et « Revoir à » ;
  - les sous-titres : le `<track>` est chargé ;
  - la console, qui ne doit montrer aucune erreur.
- Range les captures dans `fide-work/pilotes/captures/<slug>-…jpg`.

### 8. Le compte rendu

Fais un compte rendu court, en français simple et sans jargon. Il contient :

- ce qui est fait, avec l'adresse locale de la page ;
- les crédits ElevenLabs et le coût OpenAI ;
- **les doutes à poser à Yohann**, avec l'heure dans la vidéo ;
- ce qu'il faut regarder.

Écris les doutes de la leçon dans `fide-work/relecture/<slug>.md`, un fichier par leçon, pour que plusieurs chats ne se gênent pas.

## Plusieurs chats en même temps

- Chaque chat ne touche que les fichiers de **sa** leçon :
  - `contenu/<slug>.mjs` ;
  - `images/<slug>/` ;
  - `sous-titres/corrections/<slug>.json` ;
  - `audio/<slug>/` ;
  - `relecture/<slug>.md`.
- Ne modifie pas `lib.mjs` ni les outils communs. Si un outil manque, signale-le au chat principal.
- Le serveur `next dev` est partagé : ne le relance pas et ne l'arrête pas.

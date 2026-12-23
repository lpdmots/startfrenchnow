import type { Locale } from "@/i18n";

/** Les textes de /fide viennent des dictionnaires du site. Ici : seulement ceux que la nouvelle mise en page ajoute. */
const fr = {
    hero: { oral: "Oral, 40\u00a0minutes", written: "Écrit, 60\u00a0minutes", speak: "Parler", listen: "Comprendre", readWrite: "Lire et écrire", min: "min", ruler: "Les épreuves du test, minute par minute" },
    play: "Voir la vidéo",
    results: { title: "Deux parties, deux résultats", example: "Exemple de résultat", oral: "Oral", written: "Écrit", parts: ["Parler et comprendre, 40\u00a0minutes", "Lire et écrire, 1\u00a0heure"] },
    levels: {
        title: "La même situation, [trois niveaux]",
        lead: "Choisissez une situation et comparez les phrases.",
        pick: "Situation",
        situations: [
            { key: "health", label: "La santé", image: "la-sante-dialogues-et-vocabulaire", lines: [["J’ai mal au dos.", ""], ["J’ai mal au dos depuis trois jours et je ne peux pas travailler.", ""], ["Je me suis fait mal au dos en portant des cartons. Si possible, j’aimerais voir un médecin aujourd’hui.", ""]] },
            { key: "housing", label: "Le logement", image: "rechercher-un-logement", lines: [["Je cherche un appartement de deux pièces.", ""], ["Je cherche un appartement plus grand, parce que ma famille arrive en mai.", ""], ["Si le loyer était un peu moins cher, je prendrais cet appartement tout de suite.", ""]] },
            { key: "transport", label: "Les transports", image: "les-transports-le-train", lines: [["Un billet pour Berne, s’il vous plaît.", ""], ["J’ai raté mon train. À quelle heure part le prochain ?", ""], ["Mon train a été supprimé. Est-ce que je pourrais me faire rembourser le billet ?", ""]] },
            { key: "shopping", label: "Les achats", image: "faire-un-achat", lines: [["C’est combien, le pull rouge ?", ""], ["J’ai acheté ce pull hier, mais il est trop petit. Je voudrais l’échanger.", ""], ["Je comprends vos conditions, mais le pull avait déjà un trou quand je l’ai acheté.", ""]] },
            { key: "work", label: "Le travail", image: "le-travail-vocabulaire", lines: [["Je travaille sur un chantier, à Lausanne.", ""], ["Avant, je travaillais dans un hôtel. Maintenant, je suis sur les chantiers.", ""], ["Ce poste m’intéresse, car j’aimerais avoir plus de responsabilités qu’avant.", ""]] },
        ],
    },
    speaking: { always: "Tout le monde commence ici", or: "Puis, selon vos réponses", a1: "L’épreuve continue au niveau A1.", level: "Niveau" },
    listening: {
        heard: "Vous entendez",
        youAnswer: "Vous répondez",
        choose: "Vous choisissez l’image",
        images: ["La poste", "La banque", "Le garage"],
        lines: { a1: "Je dois passer à la banque.", a2: "Je voulais aller à la poste, mais elle est fermée. Alors je passe d’abord à la banque.", b1: "Le vendredi, la banque ferme à midi. Je préfère y aller lundi matin, avant le travail." },
        question: "Quand est-ce qu’il va à la banque ?",
        answer: "Lundi matin, avant le travail.",
        score: "La note de l’oral",
    },
    writing: { pick: "Niveau visé", paths: ["De A1 à A2", "De A2 à B1"], module: "Module", read: "Lire", write: "Écrire", tasksTitle: "Ce que l’on vous demande", tasks: ["Repérer et recopier des informations", "Remplir un formulaire", "Répondre à un e-mail", "Rédiger une lettre simple", "Choisir le bon résumé d’un document"] },
    pdf: { note: "Un PDF, dans votre boîte mail.", sending: "Envoi…" },
    tips: { before: "Avant le test", list: "Ma liste", saved: "Vos coches restent sur cet appareil." },
    band: { title: "15 minutes avec Yohann, votre professeur" },
    guides: { free: "Gratuit" },
    contact: {
        s1: "Bonjour ! Mon objectif :",
        s2: "Aujourd’hui, mon niveau est",
        s3: "À l’oral, je vise",
        choose: "à choisir",
        unknown: "je ne sais pas",
        goals: [["Préparation FIDE", "la préparation au test"], ["Naturalisation", "la naturalisation"]],
        message: "Une demande spécifique ? (facultatif)",
        sending: "Envoi…",
        or: "Vous préférez en parler ?",
    },
    faq: { groups: ["Le test", "Les niveaux", "Les résultats", "La préparation"] },
};

type Copy = Omit<typeof fr, never>;

const en: Copy = {
    hero: { oral: "Oral, 40\u00a0minutes", written: "Written, 60\u00a0minutes", speak: "Speaking", listen: "Listening", readWrite: "Reading and writing", min: "min", ruler: "The sections of the test, minute by minute" },
    play: "Watch the video",
    results: { title: "Two parts, two results", example: "Sample result", oral: "Oral", written: "Written", parts: ["Speaking and listening, 40\u00a0minutes", "Reading and writing, 1\u00a0hour"] },
    levels: {
        title: "One situation, [three levels]",
        lead: "Pick a situation and compare the sentences.",
        pick: "Situation",
        situations: fr.levels.situations.map((situation, index) => {
            const words = [
                ["Health", "My back hurts.", "My back has been hurting for three days and I can’t work.", "I hurt my back carrying boxes. If possible, I’d like to see a doctor today."],
                ["Housing", "I’m looking for a two-room flat.", "I’m looking for a bigger flat because my family is arriving in May.", "If the rent were a little lower, I’d take this flat right away."],
                ["Transport", "A ticket to Bern, please.", "I missed my train. What time does the next one leave?", "My train was cancelled. Could I get a refund for the ticket?"],
                ["Shopping", "How much is the red jumper?", "I bought this jumper yesterday, but it’s too small. I’d like to exchange it.", "I understand your terms, but the jumper already had a hole in it when I bought it."],
                ["Work", "I work on a building site in Lausanne.", "I used to work in a hotel. Now I work on building sites.", "I’m interested in this job because I’d like more responsibility than before."],
            ][index];
            return { ...situation, label: words[0], lines: situation.lines.map(([line], level) => [line, words[level + 1]]) };
        }),
    },
    speaking: { always: "Everyone starts here", or: "Then, depending on your answers", a1: "The test continues at A1 level.", level: "Level" },
    listening: { ...fr.listening, heard: "You hear", youAnswer: "You answer", choose: "You choose the picture", images: ["The post office", "The bank", "The garage"], score: "The oral score" },
    writing: { pick: "Target level", paths: ["From A1 to A2", "From A2 to B1"], module: "Module", read: "Read", write: "Write", tasksTitle: "What you will be asked to do", tasks: ["Find and copy information", "Fill out a form", "Answer an email", "Write a short letter", "Choose the right summary of a document"] },
    pdf: { note: "A PDF, straight to your inbox.", sending: "Sending…" },
    tips: { before: "Before the test", list: "My checklist", saved: "Your ticks stay on this device." },
    band: { title: "15 minutes with Yohann, your teacher" },
    guides: { free: "Free" },
    contact: {
        s1: "Hello! My goal:",
        s2: "Today, my level is",
        s3: "For speaking, I am aiming for",
        choose: "choose",
        unknown: "I don’t know",
        goals: [["Préparation FIDE", "test preparation"], ["Naturalisation", "naturalization"]],
        message: "Any specific request? (optional)",
        sending: "Sending…",
        or: "Would you rather talk?",
    },
    faq: { groups: ["The test", "Levels", "Results", "Preparation"] },
};

export type FideCopy = Copy;
export const fideCopy = (locale: Locale): FideCopy => (locale === "fr" ? fr : en);

/** Espaces insécables devant ? ! : ; et dans les guillemets français. */
export const nbsp = (text: string) => text.replace(/ ([?!:;»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (min|CHF|h)/g, "$1\u00a0$2");

// Les sept situations de la page. Chacune existe dans les deux packs : une leçon (Classique) et un scénario A2 (Premium).
// Phrases, traductions et audios viennent des leçons ; image et consigne audio viennent des scénarios « Parler ».
const cloud = process.env.NEXT_PUBLIC_CLOUD_FRONT_DOMAIN_NAME ?? "";
const image = (id: string) => `https://cdn.sanity.io/images/nmy4bbju/production/${id}-1536x1024.webp`;

export type Phrase = { fr: string; en: string; audio: string };
export type Scene = {
    key: string;
    name: { fr: string; en: string };
    person: string;
    size: [number, number];
    minutes: number;
    phrases: [Phrase, Phrase, Phrase];
    exam: { image: string; audio: string; alt: { fr: string; en: string } };
};

const scene = (
    key: string,
    name: Scene["name"],
    lesson: string,
    person: string,
    size: Scene["size"],
    minutes: number,
    phrases: [string, string, string][],
    exam: [string, string, string, string],
): Scene => ({
    key,
    name,
    person: `/images/fide/lessons/${person}.webp`,
    size,
    minutes,
    phrases: phrases.map(([fr, en, file]) => ({ fr, en, audio: `${cloud}sons/fide-lecons/${lesson}/mots/${file}.mp3` })) as Scene["phrases"],
    exam: { image: image(exam[0]), audio: `${cloud}mock-exams/parler/${exam[1]}/image-description-consigne-yohann.mp3`, alt: { fr: exam[2], en: exam[3] } },
});

export const SCENES: Scene[] = [
    scene("train", { fr: "Le train", en: "The train" }, "les-transports-le-train", "les-transports-le-train", [800, 771], 11, [
        ["C'est bien le train pour Vevey ?", "Is this the train to Vevey?", "c-est-bien"],
        ["J'ai dix minutes pour ma correspondance.", "I have ten minutes for my connection.", "une-correspondance"],
        ["On se retrouve sur le quai ?", "Shall we meet on the platform?", "le-quai"],
    ], ["49856d67e03fb1c2ad5e2ffce8c7ad673ad47682", "les-transports", "Un homme téléphone dans un bus bloqué par la circulation.", "A man on the phone in a bus stuck in traffic."]),
    scene("bank", { fr: "La banque", en: "The bank" }, "la-banque", "la-banque", [773, 800], 23, [
        ["J'ai retiré cent francs ce matin.", "I withdrew a hundred francs this morning.", "retirer-de-l-argent"],
        ["Je te fais un virement ce soir.", "I'll send you a transfer tonight.", "faire-un-virement"],
        ["Je préfère payer en espèces.", "I'd rather pay in cash.", "en-especes"],
    ], ["ed5c5460edaba1e84b75534db868c8de0c9c2fa6", "la-banque", "Une femme téléphone devant un bancomat qui refuse sa carte.", "A woman on the phone at a cash machine that refuses her card."]),
    scene("home", { fr: "Le logement", en: "Housing" }, "rechercher-un-logement", "rechercher-un-logement", [636, 607], 49, [
        ["J'ai vu votre annonce sur internet.", "I saw your ad online.", "une-annonce"],
        ["Je cherche un studio meublé.", "I'm looking for a furnished studio.", "meuble"],
        ["J'ai envoyé mon dossier à l'agence.", "I sent my application to the agency.", "un-dossier"],
    ], ["0ead7fc516e5b5a9b9670fdbf13be914e2fcf648", "le-menage", "Un homme téléphone à une réparatrice à côté de son lave-vaisselle en panne.", "A man calls a repairwoman next to his broken dishwasher."]),
    scene("post", { fr: "La poste", en: "The post office" }, "la-poste-2", "la-poste-2", [714, 800], 8, [
        ["Je vais retirer un colis à la poste.", "I'm going to collect a parcel at the post office.", "retirer-un-colis"],
        ["Ça met combien de temps pour arriver en Espagne ?", "How long does it take to get to Spain?", "ca-met-combien-de-temps"],
        ["J'ai reçu l'accusé de réception ce matin.", "I got the acknowledgement of receipt this morning.", "un-accuse-de-reception"],
    ], ["868904ba3e9a2b45622e54d9bab1b012b3989f7f", "la-poste", "Une dame téléphone à la poste devant sa boîte aux lettres vide.", "A woman calls the post office in front of her empty letterbox."]),
    scene("neighbours", { fr: "Les voisins", en: "Neighbours" }, "les-voisins-vocabulaire", "les-voisins-scenarios-fide-a2-et-b1", [618, 596], 13, [
        ["Vous pourriez baisser la musique, s'il vous plaît ?", "Could you turn the music down, please?", "vous-pourriez-baisser-la-musique"],
        ["Tu peux me prêter un marteau ?", "Can you lend me a hammer?", "preter"],
        ["Est-ce que la musique vous dérange ?", "Is the music bothering you?", "deranger"],
    ], ["ec39f36ba7a91696b26dbf28760a529b616d3cab", "la-buanderie", "Un homme téléphone dans la buanderie et montre le calendrier.", "A man on the phone in the laundry room, pointing at the schedule."]),
    scene("health", { fr: "La santé", en: "Health" }, "la-sante-dialogues-et-vocabulaire", "sante-scenarios-types-fide-a2-et-b1", [566, 612], 35, [
        ["J'ai mal à la gorge quand je mange.", "My throat hurts when I eat.", "avoir-mal-a"],
        ["Vous avez quelque chose contre la toux ?", "Do you have something for a cough?", "la-toux"],
        ["J'ai oublié mon ordonnance à la maison.", "I left my prescription at home.", "une-ordonnance"],
    ], ["2224c56b9d6fb632c7c1b3f7c172bd771ec365e2", "malade", "Un homme malade téléphone au cabinet médical depuis son canapé.", "A sick man calls the doctor's office from his sofa."]),
    scene("work", { fr: "Le travail", en: "Work" }, "le-travail-vocabulaire", "le-travail-vocabulaire", [568, 629], 24, [
        ["Je cherche un emploi à temps partiel.", "I'm looking for a part-time job.", "a-temps-partiel"],
        ["J'ai vu une offre d'emploi intéressante.", "I saw an interesting job ad.", "une-offre-d-emploi"],
        ["J'aime travailler en équipe.", "I like working in a team.", "travailler-en-equipe"],
    ], ["3d36f318ff33ec44a0b2d880d25ead270d9be2ac", "l-annonce", "Un homme lit une offre d'emploi dans le journal et téléphone à la fleuriste.", "A man reads a job ad in the newspaper and calls the florist."]),
];

// Textes propres à cette version d'essai de /fide/private-courses.
// Le contenu de la page actuelle vient des dictionnaires ; ici ne restent que les mots des nouveaux composants.
// Les répliques du cours restent en français dans les deux langues (une traduction s'affiche dessous en anglais).

/** Un bout de réplique : texte simple, ou mot que le prof passe au surligneur. */
export type Piece = string | { m: string };
export type Line = { who: "teacher" | "student"; say: Piece[]; gloss: string };
export type BeatKey = "plan" | "scenarios" | "feedback" | "flexible";
export type PlanKey = "fide-boost" | "fide-essentials" | "fide-mastery";

/** Le cours en quatre moments : chacun illustre un atout de la page actuelle. */
export const BEATS: { key: BeatKey; lines: Line[] }[] = [
    {
        key: "plan",
        lines: [
            { who: "teacher", say: ["Votre test est dans un mois ? Voici notre plan, séance par séance."], gloss: "Your test is in a month? Here is our plan, session by session." },
            { who: "student", say: ["D’accord. On commence par l’oral ?"], gloss: "OK. Shall we start with speaking?" },
        ],
    },
    {
        key: "scenarios",
        lines: [
            { who: "teacher", say: ["Vous êtes à la poste. Vous voulez envoyer un colis."], gloss: "You are at the post office. You want to send a parcel." },
            { who: "student", say: ["Bonjour, je veux envoyer un colis à Portugal."], gloss: "Hello, I want to send a parcel to Portugal." },
        ],
    },
    {
        key: "feedback",
        lines: [
            {
                who: "teacher",
                say: ["Presque ! On dit « ", { m: "au" }, " Portugal ». Et « je ", { m: "voudrais" }, " », c’est plus poli."],
                gloss: "Almost! We say “au Portugal”. And “je voudrais” is more polite.",
            },
            { who: "student", say: ["Je voudrais envoyer un colis au Portugal."], gloss: "I would like to send a parcel to Portugal." },
        ],
    },
    {
        key: "flexible",
        lines: [
            { who: "student", say: ["On peut continuer jeudi soir ?"], gloss: "Can we continue on Thursday evening?" },
            { who: "teacher", say: ["Oui. Vous réservez l’heure qui vous convient."], gloss: "Yes. You book the time that suits you." },
        ],
    },
];

/** Les valeurs envoyées par le formulaire : les mêmes que sur la page actuelle. */
export const FORM_VALUES = {
    objectif: ["Préparation FIDE", "Naturalisation"],
    niveauActuel: ["A0", "A1", "A2", "B1", "Je ne sais pas"],
    niveauSouhaite: ["A1", "A2", "B1", "Je ne sais pas"],
} as const;

const fr = {
    hero: {
        stage: "Un cours privé en quatre moments",
        teacher: "Yohann",
        student: "Vous",
        pause: "Mettre le dialogue en pause",
        resume: "Relancer le dialogue",
        udemy: "sur Udemy",
    },
    teacher: {
        photoAlt: "Yohann Coussot, professeur de français",
        yes: "Oui",
        no: "Non",
        criterion: "Critère",
        udemyLearners: "60 000+ apprenants",
        udemyStars: "5 étoiles sur 5",
    },
    pricing: {
        shortcuts: "Trois façons de commencer",
        hoursUnit: "h",
        less: "Une heure de moins",
        more: "Une heure de plus",
        slider: "Nombre d’heures de cours",
        perHour: "par heure",
        total: "Total",
        saving: "Vous économisez",
        loading: "Calcul du prix…",
        from: "dès",
        already: "Déjà client ? Pour bénéficier d’un tarif préférentiel,",
        mixPlus: "plus",
        mixA: "Cours privés",
        mixB: "Pack Exam",
        plans: {
            "fide-boost": {
                name: "Boost",
                description: ["1 heure pour ", "booster", " votre français et gagner en ", "confiance", " avant l’examen."],
                whatYouGet: "Objectifs visés",
                features: ["Préparation rapide et ciblée", "Pratiquez 1 ou 2 scénarios clés", "Boostez votre confiance", "Recevez des conseils d’expert"],
                extrasTitle: "La date de l’examen est proche ?",
                extras: ["Réservez votre cours pour demain !"],
                buy: ["Acheter {quantity} heure pour", "Acheter {quantity} heures pour"],
            },
            "fide-essentials": {
                name: "Essentials",
                description: ["Une préparation complète pour maîtriser les grands thèmes de l’examen FIDE et pratiquer les scénarios oraux."],
                whatYouGet: "Objectifs visés",
                features: [
                    "Maîtrisez tous les thèmes de l’examen FIDE.",
                    "Élargissez et mettez en pratique le vocabulaire spécifique à l’examen FIDE.",
                    "Abordez la partie orale avec confiance",
                    "Recevez des conseils d’expert",
                ],
                extrasTitle: "Ressources exclusives",
                extras: ["Accès aux scénarios d’entraînement : Parler (A1 à B1)", "Accès aux scénarios d’entraînement : Écouter (A1 à B1)"],
                buy: ["Acheter {quantity} heure pour", "Acheter {quantity} heures pour"],
            },
            "fide-mastery": {
                name: "Mastery",
                description: ["Pour une préparation ", "la plus complète", " possible de l’examen FIDE."],
                whatYouGet: "Objectifs visés",
                features: [
                    "Maîtrisez tous les scénarios et sujets récents",
                    "Élargissez et mettez en pratique le vocabulaire « Fide »",
                    "Abordez la partie orale avec confiance",
                    "Recevez des conseils d’expert",
                ],
                extrasTitle: "Ressources exclusives FIDE",
                extras: ["Accès aux scénarios A2-B1 de l’examen", "Accès à la liste des scénarios récents (mois en cours)", "Accès gratuit à 50 heures de cours Udemy"],
                buy: ["Acheter {quantity} heure pour", "Acheter {quantity} heures pour"],
            },
        },
    },
    lesson: { play: "Voir un extrait du cours", order: "Le déroulé d’une séance" },
    reviews: {
        more: "Voir plus d’avis",
        less: "Réduire",
        result: "Voir le résultat",
        resultOf: "Résultat de",
        close: "Fermer",
        play: "Voir la vidéo",
        level: "Niveau obtenu",
    },
    contact: {
        imageAlt: "Le professeur remet un plan d’étude à une élève",
        sent: "Message envoyé",
        again: "Envoyer un autre message",
        path: "De {from} à {to}",
        emailLabel: "Votre adresse e-mail",
    },
    next: { packAlt: "Un élève écoute une leçon et prend des notes", examsAlt: "Une élève passe un examen blanc avec un examinateur" },
};

const en: typeof fr = {
    hero: {
        stage: "A private lesson in four moments",
        teacher: "Yohann",
        student: "You",
        pause: "Pause the dialogue",
        resume: "Resume the dialogue",
        udemy: "on Udemy",
    },
    teacher: {
        photoAlt: "Yohann Coussot, French teacher",
        yes: "Yes",
        no: "No",
        criterion: "Criterion",
        udemyLearners: "60,000+ learners",
        udemyStars: "5 stars out of 5",
    },
    pricing: {
        shortcuts: "Three ways to start",
        hoursUnit: "h",
        less: "One hour less",
        more: "One hour more",
        slider: "Number of lesson hours",
        perHour: "per hour",
        total: "Total",
        saving: "You save",
        loading: "Calculating the price…",
        from: "from",
        already: "Already a customer? For a preferential rate,",
        mixPlus: "plus",
        mixA: "Private lessons",
        mixB: "Exam Pack",
        plans: {
            "fide-boost": {
                name: "Boost",
                description: ["Need a ", "last-minute", " boost to feel fully prepared for your exam?"],
                whatYouGet: "What we can do",
                features: ["Quick, targeted preparation", "Practice key scenarios", "Boost your confidence", "Receive expert tips"],
                extrasTitle: "No time before the exam?",
                extras: ["Book your class for tomorrow!"],
                buy: ["Buy {quantity} hour for", "Buy {quantity} hours for"],
            },
            "fide-essentials": {
                name: "Essentials",
                description: ["A complete preparation to master the ", "main themes", " of the FIDE exam and practice ", "oral scenarios", "."],
                whatYouGet: "What we can do",
                features: ["Master all the main themes of the FIDE exam", "Build and use vocabulary specific to the FIDE exam", "Boost your confidence", "Receive expert tips"],
                extrasTitle: "Exclusive resources",
                extras: ["Access to training scenarios: Speaking (A1 to B1)", "Access to training scenarios: Listening (A1 to B1)"],
                buy: ["Buy {quantity} hour for", "Buy {quantity} hours for"],
            },
            "fide-mastery": {
                name: "Mastery",
                description: ["Gain ", "complete mastery", " and ", "confidence", " for exam day."],
                whatYouGet: "What we can do",
                features: ["Practice all FIDE scenarios", "Expand “FIDE” vocabulary", "Boost your confidence", "Receive expert tips"],
                extrasTitle: "Exclusive FIDE resources",
                extras: ["Access to all A2 and B1 exam scenarios", "Access to last month’s FIDE exam topics", "Free access to all my Udemy courses (50 hours of content, 100+ audios)"],
                buy: ["Buy {quantity} hour for", "Buy {quantity} hours for"],
            },
        },
    },
    lesson: { play: "Watch a lesson extract", order: "How a session unfolds" },
    reviews: {
        more: "See more reviews",
        less: "Show less",
        result: "See the result",
        resultOf: "Result of",
        close: "Close",
        play: "Watch the video",
        level: "Level achieved",
    },
    contact: {
        imageAlt: "The teacher hands a study plan to a student",
        sent: "Message sent",
        again: "Send another message",
        path: "From {from} to {to}",
        emailLabel: "Your email address",
    },
    next: { packAlt: "A learner listens to a lesson and takes notes", examsAlt: "A learner takes a mock exam with an examiner" },
};

export type CoursesCopy = typeof fr;
export type PlanCopy = CoursesCopy["pricing"]["plans"][PlanKey];

export function coursesCopy(locale: string): CoursesCopy {
    return locale === "fr" ? fr : en;
}

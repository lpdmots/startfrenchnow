// Les dessins de la page. Pour en changer un : remplacer le fichier dans public/images/fide/private-courses-fable,
// puis corriger ici sa largeur et sa hauteur.
const dir = "/images/fide/private-courses-fable";

export const ART = {
    lesson: { src: `${dir}/scene-cours.webp`, width: 1200, height: 537 },
    plan: { src: `${dir}/entretien.webp`, width: 900, height: 523 },
    pack: { src: `${dir}/pack.webp`, width: 800, height: 800 },
    exams: { src: `${dir}/examens.webp`, width: 800, height: 571 },
    plans: {
        "fide-boost": { src: `${dir}/formule-boost.webp`, width: 720, height: 661 },
        "fide-essentials": { src: `${dir}/formule-essentials.webp`, width: 720, height: 714 },
        "fide-mastery": { src: `${dir}/formule-mastery.webp`, width: 720, height: 660 },
    },
} as const;

export const TEACHER_PHOTO = "/images/yoh-coussot.png";

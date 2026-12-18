import { defineField, defineType } from "sanity";

export default defineType({
    name: "fideExam",
    title: "Examen Comprendre",
    type: "document",
    fields: [
        defineField({
            name: "description",
            title: "Description",
            type: "string",
        }),
        defineField({
            name: "title",
            title: "Title",
            type: "string",
        }),
        defineField({
            name: "image",
            title: "Main image",
            type: "image",
            options: {
                hotspot: true,
            },
        }),
        defineField({
            name: "competence",
            title: "Competence",
            type: "string",
            options: {
                list: ["Parler", "Comprendre", "Lire & Écrire"],
                layout: "dropdown",
            },
        }),
        defineField({
            name: "isPreview",
            title: "En preview ?",
            type: "boolean",
            initialValue: false,
        }),
        defineField({
            name: "levels",
            title: "Levels",
            type: "array",
            of: [
                {
                    type: "string",
                    options: {
                        list: ["A1", "A2", "B1", "A1+", "A2+", "all"],
                    },
                },
            ],
        }),
        defineField({
            name: "tracks",
            title: "Tracks",
            type: "array",
            of: [
                {
                    type: "object",
                    fields: [
                        { name: "title", type: "string", title: "Titre" },
                        { name: "src", type: "string", title: "MP3" },
                        { name: "text", type: "text", title: "Texte" },
                        {
                            name: "keyPhrase",
                            type: "string",
                            title: "Phrase-clé (pistes Audio)",
                            description: "Copie exacte du passage du texte qui donne la réponse. Il est souligné dans la correction.",
                        },
                        {
                            name: "keyWord",
                            type: "string",
                            title: "Mot décisif (pistes Audio)",
                            description: "Copie exacte d'un mot ou deux de la phrase-clé. Il est surligné en jaune.",
                        },
                        {
                            name: "trap",
                            type: "text",
                            rows: 2,
                            title: "Piège (pistes Audio)",
                            description: "Une phrase qui explique pourquoi une mauvaise réponse était tentante. **gras** autorisé.",
                        },
                    ],
                },
            ],
        }),
        defineField({
            name: "responses",
            title: "Responses",
            type: "array",
            of: [
                {
                    type: "object",
                    fields: [
                        { name: "image", type: "image", title: "Image" },
                        { name: "isCorrect", type: "boolean", title: "Is Correct?" },
                    ],
                },
            ],
        }),
        defineField({
            name: "responsesB1",
            title: "Responses B1",
            type: "array",
            of: [
                {
                    type: "object",
                    fields: [
                        { name: "modelAnswer", type: "string", title: "Réponse type" },
                        { name: "correctIf", type: "string", title: "Réponse juste si" },
                        { name: "partialIf", type: "string", title: "Réponse approximative si" },
                        { name: "incorrectIf", type: "string", title: "Réponse fausse si" },
                    ],
                },
            ],
        }),
        defineField({
            name: "pdf",
            title: "PDF",
            type: "string",
            description: 'Lien vers le PDF de des examens de type "Lire & Écrire"',
        }),
        defineField({
            name: "secondaryTitle",
            title: "Titre secondaire",
            type: "string",
            description: "Optionnel, utilisé si le titre principal ne doit pas être montré sans la permission adéquate.",
        }),
        defineField({
            name: "order",
            title: "Ordre",
            type: "number",
            description: "Utilisé pour ordonner les exams dans une liste.",
        }),
    ],

    preview: {
        select: {
            title: "title",
            description: "description",
            levels: "levels",
            media: "image",
        },
        prepare({ title, levels, media, description }) {
            return {
                title: `${levels.join(", ")} - ${title}`,
                media,
                subtitle: description,
            };
        },
    },
});

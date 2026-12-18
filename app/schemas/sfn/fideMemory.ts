import { defineArrayMember, defineField, defineType } from "sanity";

// Vocabulaire FIDE (page « Mon vocabulaire ») : les progrès d'un élève (un document par élève,
// _id = "fideMemory-<id de l'utilisateur>"). Écrit par le site (app/serverActions/fideMemoryActions.ts),
// règles dans app/lib/fideMemoryRules.ts. Gardé hors du document utilisateur pour ne pas l'alourdir
// ni le réécrire à chaque révision.

export default defineType({
    name: "fideMemory",
    title: "Vocabulaire FIDE (élève)",
    type: "document",
    readOnly: true,
    fields: [
        defineField({ name: "user", title: "Élève", type: "reference", to: [{ type: "user" }], weak: true }),
        defineField({ name: "updatedAt", title: "Dernière modification", type: "datetime" }),
        defineField({
            name: "words",
            title: "Mots",
            type: "array",
            of: [
                defineArrayMember({
                    name: "vocabProgress",
                    type: "object",
                    fields: [
                        defineField({ name: "id", title: "Mot", type: "string" }),
                        defineField({ name: "step", title: "Étapes réussies (3 = appris)", type: "number" }),
                        defineField({ name: "lastDay", title: "Dernier jour travaillé", type: "date" }),
                        defineField({ name: "excluded", title: "Exclu des révisions", type: "boolean" }),
                    ],
                    preview: {
                        select: { title: "id", step: "step", excluded: "excluded" },
                        prepare: ({ title, step, excluded }) => ({ title, subtitle: excluded ? "Exclu" : `${step ?? 0} / 3` }),
                    },
                }),
            ],
        }),
        defineField({
            name: "themes",
            title: "Thèmes choisis par l'élève",
            description: "Seulement les choix qui changent le réglage par défaut (vidéo vue = thème dans la révision).",
            type: "array",
            of: [
                defineArrayMember({
                    name: "vocabTheme",
                    type: "object",
                    fields: [
                        defineField({ name: "post", title: "Vidéo (id du post)", type: "string" }),
                        defineField({ name: "on", title: "Dans la révision", type: "boolean" }),
                    ],
                }),
            ],
        }),
        defineField({ name: "formats", title: "Exercice des jours 1, 2 et 3", type: "array", of: [{ type: "string" }] }),
    ],
    preview: {
        select: { name: "user.name", email: "user.email", count: "words.length" },
        prepare: ({ name, email, count }) => ({ title: name || email || "Élève", subtitle: `${count ?? 0} mot(s)` }),
    },
});

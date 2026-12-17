"use server";
import { groq } from "next-sanity";
import { client } from "../lib/sanity.client";
import { filterReadableContentIds } from "../lib/sanityContentAccess";
import { Exercise, ThemeWithVocab, VocabItem } from "../types/sfn/blog";

// Exercices, cartes et mots du blog, lus depuis le navigateur.
// Avant chaque lecture, on vérifie que le document est utilisé par un post que le visiteur peut voir
// (article du blog, aperçu gratuit, ou produit acheté) : voir app/lib/sanityContentAccess.ts.

const queryThemes = groq`
        *[_type == "theme" && _id in $refs]
        {
            ...,
            vocabItems[]->,
        }
    `;

export const getThemes = async (refs: string[]) => {
    try {
        const readable = await filterReadableContentIds(refs);
        if (!readable.length) return { themes: [] as ThemeWithVocab[], status: 200 };
        const themes: ThemeWithVocab[] = await client.fetch(queryThemes, { refs: readable });
        return { themes, status: 200 };
    } catch (error: any) {
        return { error: "Something went wrong, please contact us.", status: 500 };
    }
};

const queryVocabItems = groq`
        *[_type == "vocabItem" && _id in $refs]
        {
            ...,
            vocabItems[]->,
        }
    `;

export const getVocabItems = async (refs: string[]) => {
    try {
        const readable = await filterReadableContentIds(refs);
        if (!readable.length) return { vocabItems: [] as VocabItem[], status: 200 };
        const vocabItems: VocabItem[] = await client.fetch(queryVocabItems, { refs: readable });
        return { vocabItems, status: 200 };
    } catch (error: any) {
        return { error: "Something went wrong, please contact us.", status: 500 };
    }
};

const queryExercise = groq`
    *[_type == "exercise" && _id == $ref][0]
`;

export const fetchExercise = async (ref: string) => {
    try {
        const [readable] = await filterReadableContentIds([ref]);
        if (!readable) throw new Error("Exercise not found");
        const exercise: Exercise = await client.fetch(queryExercise, { ref: readable });
        if (!exercise) throw new Error("Exercise not found");
        return { exercise, status: 200 };
    } catch (error: any) {
        return { error: "Something went wrong, please contact us.", status: 500 };
    }
};

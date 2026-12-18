import { Fragment, type ReactNode } from "react";

// Met en valeur, dans le texte d'un audio, le passage qui donne la réponse (souligné)
// et le mot décisif (surligné). Les deux viennent de Sanity : s'ils ne sont pas trouvés tels quels,
// le texte reste brut plutôt que de surligner au mauvais endroit.
export function highlightAnswer(text: string, keyPhrase?: string, keyWord?: string): ReactNode {
    if (!text) return null;
    const phrase = keyPhrase?.trim();
    const word = keyWord?.trim();

    const markWord = (chunk: string, key: string): ReactNode => {
        if (!word) return chunk;
        const i = chunk.indexOf(word);
        if (i < 0) return chunk;
        return (
            <Fragment key={key}>
                {chunk.slice(0, i)}
                <mark className="cp-hl">{word}</mark>
                {chunk.slice(i + word.length)}
            </Fragment>
        );
    };

    if (phrase) {
        const i = text.indexOf(phrase);
        if (i >= 0) {
            return (
                <>
                    {text.slice(0, i)}
                    <span className="cp-key">{markWord(phrase, "w")}</span>
                    {text.slice(i + phrase.length)}
                </>
            );
        }
    }
    return markWord(text, "w");
}

// « **mot** » devient du gras ; le reste est du texte simple.
export function boldMarkup(text: string): ReactNode {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <Fragment key={i}>{part}</Fragment>,
    );
}

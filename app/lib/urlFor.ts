import ImageUrlBuilder from "@sanity/image-url";

// Construit les URL d'images (cdn.sanity.io, publiques même si le dataset est privé).
// N'importe pas le client Sanity : ce module est aussi utilisé dans le navigateur.
const builder = ImageUrlBuilder({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "",
});

function urlFor(source: any) {
    return builder.image(source);
}

export default urlFor;

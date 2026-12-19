// Recrée le catalogue pour le site après ajout d’illustrations dans public/images/fide/lessons.
import { readdir, writeFile } from "node:fs/promises";
const files = await readdir(new URL("../public/images/fide/lessons/",import.meta.url));
const slugs = files.filter(f=>/^[a-z0-9-]+\.webp$/.test(f)).map(f=>f.slice(0,-5)).sort();
await writeFile(new URL("../app/lib/fideIllustrations.json",import.meta.url),JSON.stringify(slugs,null,4)+"\n");
console.log(slugs.length,"illustrations FIDE");

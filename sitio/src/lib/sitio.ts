/** URL pública de la web (sin barra final). Se puede cambiar con NEXT_PUBLIC_SITIO o SITIO. */
export const SITIO = (process.env.NEXT_PUBLIC_SITIO ?? process.env.SITIO ?? "https://chollovoltio.es").replace(/\/+$/, "");

/** Rama que construye Cloudflare (Workers Builds). Las vistas previas de otras ramas no se indexan. */
const RAMA = process.env.WORKERS_CI_BRANCH ?? process.env.CF_PAGES_BRANCH ?? "main";

/** Se indexa solo la web de producción (rama main), salvo que se fuerce con NEXT_PUBLIC_INDEXAR=si / no. */
export const INDEXAR = process.env.NEXT_PUBLIC_INDEXAR ? process.env.NEXT_PUBLIC_INDEXAR === "si" : RAMA === "main";

// Deja cada página ya generada como archivo fijo (02/01/2027). Se ejecuta al final de `cf:build`.
// Cloudflare sirve los archivos fijos gratis, sin límite y sin gastar CPU; antes cada página vista (también las de los
// robots) pasaba por el Worker y contaba en las 100.000 peticiones y los 10 ms de CPU del plan gratis.
// El Worker sigue atendiendo lo que no es fijo: /api, /ir, /buscar, redirecciones y páginas que no existen.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Dirección de la página → archivo que la sirve (`/guias` → `guias.html`, `/sitemap.xml` → `sitemap.xml`). */
export function archivoDe(ruta, esPagina) {
  if (ruta === "/") return "index.html";
  return ruta.slice(1) + (esPagina ? ".html" : "");
}

/** Páginas que se pueden servir fijas: generadas enteras, sin caducidad y que ninguna redirección tapa. */
export function rutasFijas(manifiesto, redirecciones = []) {
  const tapadas = redirecciones.filter((r) => !r.internal).map((r) => new RegExp(r.regex));
  return Object.entries(manifiesto.routes)
    .filter(([ruta, r]) => r.initialRevalidateSeconds === false && !ruta.startsWith("/_") && !tapadas.some((t) => t.test(ruta)))
    .map(([ruta, r]) => ({ ruta, esPagina: Boolean(r.dataRoute) }));
}

export function preparar(raiz) {
  const leer = (f) => JSON.parse(readFileSync(join(raiz, ".next", f), "utf8"));
  const app = join(raiz, ".next/server/app");
  const destino = join(raiz, ".open-next/assets");
  const cabeceras = ["/_next/static/*", "  Cache-Control: public, max-age=31536000, immutable"];
  const rutas = rutasFijas(leer("prerender-manifest.json"), leer("routes-manifest.json").redirects);
  for (const { ruta, esPagina } of rutas) {
    const nombre = archivoDe(ruta, esPagina);
    const origen = join(app, esPagina ? nombre : `${nombre}.body`);
    if (!existsSync(origen)) throw new Error(`Falta ${origen}: no se puede servir ${ruta} como archivo fijo`);
    const hasta = join(destino, nombre);
    mkdirSync(dirname(hasta), { recursive: true });
    cpSync(origen, hasta);
    if (esPagina) continue;
    const h = JSON.parse(readFileSync(join(app, `${nombre}.meta`), "utf8")).headers;
    const conservar = ["content-type", "cache-control", "x-robots-tag"].filter((c) => h[c]);
    if (conservar.length) cabeceras.push(ruta, ...conservar.map((c) => `  ${c}: ${h[c]}`));
  }
  writeFileSync(join(destino, "_headers"), `${cabeceras.join("\n")}\n`);
  // Qué versión del código está publicada: «Publicar las webs» la compara con la rama main y solo publica si hay algo nuevo.
  writeFileSync(join(destino, "version.txt"), `${execFileSync("git", ["rev-parse", "HEAD"], { cwd: raiz, encoding: "utf8" }).trim()}\n`);
  return rutas.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`${preparar(dirname(process.argv[1]))} páginas servidas como archivo fijo.`);

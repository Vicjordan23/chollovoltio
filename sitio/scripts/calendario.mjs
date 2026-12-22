// Enseña el calendario de publicación de guías y artículos «Los mejores…» (ver src/lib/calendario.ts).
// Uso: npm run calendario   (sin dependencias: lee los .ts como texto)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LIB = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib");
const FICHEROS = { "/guias/": ["guias.ts", "guias-nuevas.ts", "guias-demanda.ts", "guias-temporada.ts"], "/mejores/": ["rankings.ts"] };

/** Piezas con fecha: [{ ruta, publicar, lecturas }]. Las de plantilla por modelo salen con `${m.id}`. */
export function programadas() {
  const salida = [];
  for (const [base, ficheros] of Object.entries(FICHEROS))
    for (const f of ficheros) {
      const texto = readFileSync(join(LIB, f), "utf8");
      const re = /slug: [`"]([^`"]+)[`"],\s*\n\s*publicar: "([^"]+)"/g;
      for (const m of texto.matchAll(re)) {
        const resto = texto.slice(m.index, m.index + 6000);
        const l = resto.match(/lecturas: \[([^\]]*)\]/);
        const lecturas = l ? [...l[1].matchAll(/[`"]([^`"]+)[`"]/g)].map((x) => x[1]) : [];
        salida.push({ ruta: base + m[1], publicar: m[2], lecturas });
      }
    }
  return salida.sort((a, b) => a.publicar.localeCompare(b.publicar));
}

/** Todas las rutas que existen o existirán (con y sin fecha). */
export function todasLasRutas() {
  const rutas = new Set();
  for (const [base, ficheros] of Object.entries(FICHEROS))
    for (const f of ficheros) for (const m of readFileSync(join(LIB, f), "utf8").matchAll(/^\s*slug: [`"]([^`"]+)[`"],/gm)) rutas.add(base + m[1]);
  return rutas;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  for (const p of programadas()) console.log(`${p.publicar <= hoy ? "✓" : "·"} ${p.publicar}  ${p.ruta}`);
  console.log("\n✓ publicada  · programada. Las de modelo (${m.id}) solo salen si el catálogo tiene 3 productos o más.");
}

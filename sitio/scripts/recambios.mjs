/**
 * Mete en `recambios-coches.json` las fichas de recambios que entrega Muse (encargo 11 del buzón).
 * Uso: node scripts/recambios.mjs ficha1.json ficha2.json …   Si el coche ya estaba, se sustituye.
 */
import { readFileSync, writeFileSync } from "node:fs";

const DESTINO = new URL("../src/datos/recambios-coches.json", import.meta.url);
const [dia, mes, anio] = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date()).split("/");
// Lo que ya da la ficha del coche no se anuncia como «no encontrado».
const FICHAS = new Map(JSON.parse(readFileSync(new URL("../src/datos/fichas-coches.json", import.meta.url), "utf8")).coches.map((c) => [c.id, c]));
const EN_FICHA = { isofix: "isofix", v2l: "v2l", "carga en el techo": "techoKg" };
const actuales = new Map(JSON.parse(readFileSync(DESTINO, "utf8")).map((c) => [c.id, c]));
for (const ruta of process.argv.slice(2)) {
  const e = JSON.parse(readFileSync(ruta, "utf8"));
  actuales.set(e.id, {
    id: e.id,
    fecha: e.fecha ?? `${dia}/${mes}/${anio}`,
    titulo: e.titulo,
    descripcion: e.descripcion,
    respuesta: e.respuesta,
    piezas: e.piezas.map(({ pieza, medida, version, nota, fuente }) => ({ pieza, medida, version: version || "Todas las versiones", ...(nota && { nota }), fuente })),
    sinDato: (e.no_encontrados ?? []).filter((k) => (FICHAS.get(e.id)?.[EN_FICHA[k]] ?? null) === null),
    preguntas: e.preguntas,
  });
}
writeFileSync(DESTINO, JSON.stringify([...actuales.values()], null, 1) + "\n");
console.log(`${actuales.size} coches`);

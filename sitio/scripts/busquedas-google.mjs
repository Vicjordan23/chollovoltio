// Qué busca la gente en Google de cada coche eléctrico (17/12/2026, vic: «sobre todo necesitamos saber qué busca la
// gente por Google y a partir de ahí hacer los artículos ad hoc»).
//
// Lee las sugerencias de búsqueda de Google (autocompletado, España, en español) para cada modelo de
// src/datos/coches-top.json: el nombre solo, el nombre con cada letra (a-z) y el nombre con palabras de accesorios.
// Guarda todas en src/datos/busquedas-google.json. De ahí salen los temas de articulos-auto.mjs (lib/temas-busquedas.mjs)
// y las consultas extra de buscar.py, para que el catálogo tenga los productos que la gente busca.
//
// Uso: node scripts/busquedas-google.mjs   (unos 5 minutos; se puede repetir cada mes)
import { readFileSync, writeFileSync } from "node:fs";

const DATOS = new URL("../src/datos/", import.meta.url);
const COCHES = JSON.parse(readFileSync(new URL("coches-top.json", DATOS), "utf8"));
const SALIDA = new URL("busquedas-google.json", DATOS);

const PREFIJOS = ["accesorios", "alfombrillas", "mejores accesorios", "cargador", "cable carga", "funda", "protector pantalla", "maletero", "portabicicletas", "barras techo"];
const SUFIJOS = ["accesorios", "alfombrillas", "maletero", "cargador", "cable", "funda", "protector", "soporte", "organizador", "vs", "o", "mejor", "como", "que"];
const LETRAS = "abcdefghijklmnopqrstuvwxyz".split("");

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function sugerencias(q) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=es&q=${encodeURIComponent(q)}`;
  for (let intento = 0; intento < 3; intento++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (r.ok) return (await r.json())[1] ?? [];
      console.log(`  ${q}: HTTP ${r.status}`);
    } catch (e) {
      console.log(`  ${q}: ${e.message}`);
    }
    await espera(3000 * (intento + 1));
  }
  return [];
}

async function main() {
  const salida = { fecha: new Date().toISOString().slice(0, 10), fuente: "Sugerencias de búsqueda de Google (es-ES)", modelos: {} };
  for (const coche of COCHES.modelos) {
    const base = coche.busca;
    const consultas = [base, ...LETRAS.map((l) => `${base} ${l}`), ...SUFIJOS.map((s) => `${base} ${s}`), ...PREFIJOS.map((p) => `${p} ${base}`)];
    // orden: lo que antes sale (y más veces) va primero; Google ordena sus sugerencias por popularidad
    const puntos = new Map();
    for (const q of consultas) {
      const lista = await sugerencias(q);
      lista.forEach((s, i) => {
        const t = s.toLowerCase().normalize("NFC").trim();
        puntos.set(t, (puntos.get(t) ?? 0) + (10 - Math.min(i, 9)));
      });
      await espera(250);
    }
    const ordenadas = [...puntos].sort((a, b) => b[1] - a[1]).map(([t]) => t);
    salida.modelos[coche.id] = ordenadas;
    console.log(`${coche.nombre}: ${ordenadas.length} búsquedas (${ordenadas.slice(0, 5).join(" · ")})`);
  }
  writeFileSync(SALIDA, `${JSON.stringify(salida, null, 1)}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

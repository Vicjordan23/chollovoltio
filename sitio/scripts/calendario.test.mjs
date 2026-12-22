import { test } from "node:test";
import assert from "node:assert/strict";
import { programadas, todasLasRutas } from "./calendario.mjs";

test("las fechas de publicación son válidas", () => {
  const lista = programadas();
  assert.ok(lista.length >= 20);
  for (const p of lista) assert.match(p.publicar, /^\d{4}-\d{2}-\d{2}$/, p.ruta);
});

test("no hay dos piezas con la misma ruta", () => {
  const rutas = programadas().map((p) => p.ruta);
  assert.equal(new Set(rutas).size, rutas.length);
});

test("las lecturas apuntan a guías o artículos que existen", () => {
  const rutas = todasLasRutas();
  // Las de modelo, comparativas y categorías salen del catálogo, no de estos ficheros.
  const conModelo = (r) => r.includes("${m.id}") || !/^\/(guias|mejores)\//.test(r);
  for (const p of programadas())
    for (const l of p.lecturas) {
      if (conModelo(l)) continue;
      assert.ok(rutas.has(l), `${p.ruta} enlaza a ${l}, que no existe`);
    }
});

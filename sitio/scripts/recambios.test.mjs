import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const leer = (f) => JSON.parse(readFileSync(new URL(`../src/datos/${f}`, import.meta.url), "utf8"));
const coches = leer("recambios-coches.json");
const ids = new Set(leer("fichas-coches.json").coches.map((c) => c.id));
const codigo = readFileSync(new URL("../src/lib/recambios.ts", import.meta.url), "utf8");

test("cada página de recambios tiene su coche, textos que caben en Google y piezas con fuente", () => {
  assert.equal(new Set(coches.map((c) => c.id)).size, coches.length);
  for (const c of coches) {
    assert.ok(ids.has(c.id), c.id);
    assert.ok(c.titulo.length <= 60 && c.descripcion.length >= 90 && c.descripcion.length <= 158, `${c.id}: ${c.titulo.length} y ${c.descripcion.length}`);
    assert.ok(c.respuesta.length && c.piezas.length >= 5 && c.preguntas.length >= 3, c.id);
    for (const p of c.piezas) {
      assert.ok(p.medida && p.version && /^https:\/\/\S+$/.test(p.fuente), `${c.id}: ${p.pieza}`);
      assert.ok(codigo.includes(`"${p.pieza}": {`) || codigo.includes(`\n  ${p.pieza}: {`), `${c.id}: «${p.pieza}» no está en PIEZAS y no se pintaría`);
      assert.ok(!c.sinDato.includes(p.pieza), `${c.id}: ${p.pieza} sale con dato y sin dato`);
    }
  }
});

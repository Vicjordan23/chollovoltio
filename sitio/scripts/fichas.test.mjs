import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COCHES_CARGA } from "../src/lib/carga.ts";

const leer = (f) => JSON.parse(readFileSync(new URL(`../src/datos/${f}`, import.meta.url), "utf8"));
const { coches } = leer("fichas-coches.json");
const top = leer("coches-top.json").modelos.map((m) => m.id);
const ids = new Set(coches.map((c) => c.id));
const duelos = [...readFileSync(new URL("../src/lib/duelos.ts", import.meta.url), "utf8").matchAll(/\{ a: "([^"]+)", b: "([^"]+)"/g)].map((m) => [m[1], m[2]]);

test("hay ficha de cada coche del top y sus datos son creíbles", () => {
  const ids = coches.map((c) => c.id);
  for (const id of top) assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of coches) {
    assert.ok(c.largo > 340 && c.largo < 500 && c.ancho > 160 && c.ancho < 200 && c.alto > 140 && c.alto < 180, c.id);
    for (const v of c.versiones) {
      assert.ok(v.real < v.wltp && v.real > 150, `${c.id} ${v.nombre}: autonomía`);
      if (v.frioAutopista !== null) assert.ok(v.frioAutopista < v.real, `${c.id}: con frío hace menos`);
      if (v.maleteroMax !== null) assert.ok(v.maletero < v.maleteroMax, `${c.id}: maletero`);
    }
  }
});

test("la batería y la potencia coinciden con las de la calculadora de carga", () => {
  for (const x of COCHES_CARGA) {
    const c = coches.find((f) => f.id === x.modelo);
    if (!c) continue;
    for (const v of c.versiones) assert.equal(v.ac, x.kwAC, `${c.id}: potencia en alterna`);
  }
});

test("las comparativas son de coches con ficha y no se repiten", () => {
  assert.ok(duelos.length >= 15);
  for (const [a, b] of duelos) assert.ok(a !== b && ids.has(a) && ids.has(b), `${a} ${b}`);
  assert.equal(new Set(duelos.map((d) => [...d].sort().join())).size, duelos.length);
});

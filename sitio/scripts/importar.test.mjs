import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { convertir, esChollo } from "./importar.mjs";

test("chollo solo con ≥10 % y ≥2 € de bajada real", () => {
  assert.equal(esChollo({ p: 1800, antes: 2000 }), true); // 10 %, 2 €
  assert.equal(esChollo({ p: 900, antes: 1000 }), false); // 10 % pero 1 €
  assert.equal(esChollo({ p: 9500, antes: 10000 }), false); // 5 €, 5 %
  assert.equal(esChollo({ p: 2000, antes: null }), false);
});

test("el catálogo real se convierte sin perder productos", () => {
  const catalogo = JSON.parse(readFileSync(new URL("../../catalogo.json", import.meta.url), "utf8"));
  const r = convertir(catalogo);
  assert.ok(r.oficiales.length > 0);
  for (const o of r.ofertas) assert.ok(o.pct >= 10 && o.antes - o.ahora >= 200, `${o.asin} no es chollo`);
  for (const c of r.oficiales) assert.match(c.enlace, /^https:\/\/www\.amazon\.es\/dp\//);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { categoriaDe, convertir, distinguir, esChollo, modelosDelProducto } from "./importar.mjs";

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

test("compatibilidad: cable Tipo 2 para cualquiera y V2L de BYD para los BYD que nombra", () => {
  assert.equal(modelosDelProducto({ grupo: "Volkswagen ID.4", titulo: "Cable de Carga Tipo 2, 11kW, Cable Tipo 2 a Tipo 2 para VW ID.4" }), "");
  assert.equal(modelosDelProducto({ grupo: "BYD Seal", titulo: "Adaptador V2L para BYD Atto3, Dolphin, Seal" }), "BYD Seal, BYD Atto 3");
  assert.equal(modelosDelProducto({ grupo: "Kia EV3", titulo: "Alfombrillas Kia EV3" }), "Kia EV3");
});

test("una caja de consola con alfombrilla antideslizante no es una alfombrilla", () => {
  assert.equal(categoriaDe({ titulo: "Caja de Almacenamiento para Reposabrazos Kia EV3, Alfombrilla Bandeja" }), "consola");
  assert.equal(categoriaDe({ titulo: "Alfombrillas de goma Kia EV3 con organizador de consola" }), "alfombrillas");
});

test("dos productos con el mismo nombre se distinguen por el color o las unidades, si se puede", () => {
  const p = (cola) => ({ titulo: "Baliza V16", tituloCompleto: `Baliza V16 DGT ${cola}` });
  assert.deepEqual(distinguir([p(""), p("Pack 2 unidades")]).map((c) => c.titulo), ["Baliza V16", "Baliza V16 (pack 2 unidades)"]);
  assert.deepEqual(distinguir([p("Negro"), p("Negro")]).map((c) => c.titulo), ["Baliza V16", "Baliza V16"]);
});

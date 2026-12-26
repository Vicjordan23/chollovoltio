import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const leer = (f) => JSON.parse(readFileSync(new URL(`../src/datos/${f}`, import.meta.url), "utf8"));
const problemas = leer("problemas-coches.json");
const ids = new Set(leer("fichas-coches.json").coches.map((c) => c.id));

test("cada página de problemas tiene su coche, textos que caben en Google y tabla completa", () => {
  assert.equal(new Set(problemas.map((p) => p.id)).size, problemas.length);
  for (const p of problemas) {
    assert.ok(ids.has(p.id), p.id);
    assert.ok(p.titulo.length <= 60 && p.descripcion.length >= 90 && p.descripcion.length <= 158, `${p.id}: ${p.titulo.length} y ${p.descripcion.length}`);
    assert.ok(p.respuesta.length && p.claves.length && p.secciones.length && p.preguntas.length >= 3, p.id);
    for (const f of p.tabla.filas) assert.equal(f.length, p.tabla.cabeceras.length, `${p.id}: ${f[0]}`);
  }
});

test("cada nota del texto tiene su fuente y no quedan restos de formato", () => {
  for (const p of problemas) {
    const { fuentes, ...texto } = p;
    const notas = new Set([...JSON.stringify(texto).matchAll(/\[\^(\d+)\]/g)].map((m) => Number(m[1])));
    const con = new Set(fuentes.map((f) => f.n));
    for (const n of notas) assert.ok(con.has(n), `${p.id}: nota ${n}`);
    for (const f of fuentes) assert.ok(f.texto && f.urls.length && f.urls.every((u) => /^https?:\/\/\S+$/.test(u)), `${p.id}: fuente ${f.n}`);
    assert.doesNotMatch(JSON.stringify(p.preguntas), /\*|\[\^/, p.id);
  }
});

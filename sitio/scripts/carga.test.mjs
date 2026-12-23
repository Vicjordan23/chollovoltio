import assert from "node:assert/strict";
import { test } from "node:test";
import { COCHES_CARGA, energiaDeRed, potenciaReal, PUNTOS } from "../src/lib/carga.ts";

const punto = (id) => PUNTOS.find((p) => p.id === id);

test("la potencia es la del límite más bajo", () => {
  const tri = { kwAC: 11, fases: 3 };
  const mono = { kwAC: 6.6, fases: 1 };
  assert.equal(potenciaReal(tri, punto("schuko")), 2.3);
  assert.equal(potenciaReal(tri, punto("mono32")), 7.36);
  assert.equal(potenciaReal(tri, punto("tri32")), 11);
  assert.equal(potenciaReal(mono, punto("tri32")), 6.6);
  assert.equal(potenciaReal(mono, punto("tri16")), 3.68, "un coche monofásico solo usa una fase");
});

test("la energía incluye un 10 % de pérdidas", () => {
  assert.ok(Math.abs(energiaDeRed(60, 20, 80) - 40) < 1e-9);
  assert.equal(energiaDeRed(60, 80, 20), 0);
});

test("los coches no repiten id y sus datos son creíbles", () => {
  assert.equal(new Set(COCHES_CARGA.map((c) => c.id)).size, COCHES_CARGA.length);
  for (const c of COCHES_CARGA) assert.ok(c.kwh > 20 && c.kwh < 110 && c.kwAC >= 6 && c.kwAC <= 22, c.id);
});

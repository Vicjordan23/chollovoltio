import assert from "node:assert/strict";
import { test } from "node:test";
import { frasesQueCaben, nombreLimpio, sinCortar, titulosDeFichas } from "../src/lib/titulo-ficha.ts";

test("el nombre no se queda a medias", () => {
  assert.equal(nombreLimpio("Taladro de percusión 18 V con kit de 74 piezas y maletín", 42), "Taladro de percusión 18 V con kit");
  assert.equal(nombreLimpio("6 PZS GAFAT Model 3 (Standard & Premium) Alfombrillas", 34), "6 PZS GAFAT Model 3");
  assert.equal(nombreLimpio("Funda para el volante", 60), "Funda para el volante");
  assert.equal(nombreLimpio("Llavero de repuesto para llave, llavero de…", 60), "Llavero de repuesto para llave, llavero");
});

test("títulos distintos, sin precio y de 60 caracteres como mucho", () => {
  const largo = "Marca Alfombrillas de goma a medida para el modelo nuevo del coche";
  const lista = [
    { id: "B000000001", titulo: `${largo} azul`, categoria: "x" },
    { id: "B000000002", titulo: `${largo} rojo`, categoria: "x" },
    { id: "B000000003", titulo: "Funda corta", categoria: "x" },
    { id: "B000000004", titulo: "Juego completo GAFAT Model 3 2024 2025 2026 2027 Standard y Premium Alfombrillas", categoria: "y" },
  ];
  const t = titulosDeFichas(lista, { y: [/alfombr/i, "alfombrillas"] }, ": precio");
  assert.equal(new Set(t.values()).size, 4);
  for (const v of t.values()) assert.ok(v.length <= 60, v);
  assert.equal(t.get("B000000003"), "Funda corta: precio");
  assert.match(t.get("B000000004"), /: alfombrillas/);
});

test("las descripciones acaban en una frase entera", () => {
  assert.equal(frasesQueCaben(["Uno.", "x".repeat(200), "Dos."]), "Uno. Dos.");
  assert.equal(frasesQueCaben(["Uno.", "", ["x".repeat(200), "Corta."]]), "Uno. Corta.");
  const d = sinCortar(`${"Palabra ".repeat(14)}final. ${"Otra cosa, ".repeat(12)}`);
  assert.ok(d.length <= 158 && d.endsWith("final."), d);
  assert.ok(!sinCortar("palabra ".repeat(40)).includes("…"));
});

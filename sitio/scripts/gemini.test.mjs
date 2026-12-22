// Reparto de claves, reintentos y reserva de artículos (lib/gemini.mjs y lib/reserva.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { LIGEROS, MODELOS, combinaciones, crearGemini, separarClaves } from "./lib/gemini.mjs";
import { RESERVA, sacarDeReserva, vaALaReserva } from "./lib/reserva.mjs";

const bien = (g) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(g) }] } }] }));
const mal = (estado, quotaId = "") => new Response(JSON.stringify({ error: { details: [{ violations: [{ quotaId }] }] } }), { status: estado });
/** Gemini de mentira: `responder(n.º de petición, clave, modelo)`, con reloj propio. */
function falso(claves, responder, plazo = 25) {
  let t = 0;
  const hechas = [];
  const redactar = crearGemini({
    claves, plazo, reloj: () => t, log: () => {},
    esperar: async (s) => { t += s * 1000; },
    pedir: async (url, o) => {
      const modelo = url.match(/models\/(.+):/)[1];
      hechas.push(`${o.headers["x-goog-api-key"]} ${modelo}`);
      t += 1000;
      return responder(hechas.length, o.headers["x-goog-api-key"], modelo);
    },
  });
  return { redactar, hechas };
}

test("los artículos empiezan por la última clave y de la primera solo usan los modelos ligeros", () => {
  assert.deepEqual(separarClaves("a, b\nc\n"), ["a", "b", "c"]);
  const c = combinaciones(["a", "b", "c"]);
  assert.equal(c[0].clave, "c");
  assert.equal(c[0].n, 3);
  assert.deepEqual([...new Set(c.filter((x) => x.clave === "a").map((x) => x.modelo))], LIGEROS);
  assert.equal(combinaciones(["a"]).length, MODELOS.length + LIGEROS.length);
});

test("si Google está saturado (503), espera y repite en vez de dejar el día sin artículos", async () => {
  const total = combinaciones(["a", "b"]).length;
  const { redactar, hechas } = falso(["a", "b"], (i) => (i <= total ? mal(503) : bien({ ok: 1 })));
  assert.deepEqual(await redactar("x"), { ok: 1 });
  assert.equal(hechas.length, total + 1);
});

test("la cuota del día no se vuelve a pedir; la de por minuto sí", async () => {
  const { redactar, hechas } = falso(["a"], (i, k, modelo) =>
    modelo === MODELOS[0] ? mal(429, "GenerateRequestsPerDayPerProjectPerModel-FreeTier") : i < 9 ? mal(429, "GenerateRequestsPerMinute") : bien({ ok: 1 }));
  await redactar("x");
  assert.equal(hechas.filter((h) => h.endsWith(MODELOS[0])).length, 1);
  await redactar("y");
  assert.equal(hechas.filter((h) => h.endsWith(MODELOS[0])).length, 1);
});

test("sin nada que probar, o acabado el plazo, avisa con sinCuota", async () => {
  await assert.rejects(falso(["a"], () => mal(429, "PerDay")).redactar("x"), (e) => e.sinCuota === true);
  await assert.rejects(falso(["a"], () => mal(503), 5).redactar("x"), (e) => e.sinCuota === true);
});

test("la reserva se llena tras publicar y solo saca artículos que siguen valiendo", () => {
  assert.equal(vaALaReserva(0, 0), false);
  assert.equal(vaALaReserva(2, 0), true);
  assert.equal(vaALaReserva(4, RESERVA), false);
  const g = (slug, ...slugs) => ({ slug, comparativa: { slugs } });
  const reserva = [g("ya-existe", "a"), g("sin-producto", "z"), g("buena", "a", "b"), g("otra", "a")];
  const enCatalogo = new Set(["a", "b"]);
  assert.equal(sacarDeReserva(reserva, { enCatalogo, slugsUsados: new Set(["ya-existe"]) }).slug, "buena");
  assert.equal(reserva.length, 1);
  assert.equal(sacarDeReserva([], { enCatalogo, slugsUsados: new Set() }), null);
});

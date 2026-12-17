// Comprobaciones de los artículos automáticos (scripts/articulos-auto.mjs). Ejecutar: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { clon, construirGuia, propuestasPropias, validarGuia } from "./lib/articulos-auto.mjs";

const p = (slug, categoria, titulo, precioTienda, modelos = "") => ({ slug, categoria, titulo, precioTienda, modelos, descripcion: "", puntos: ["a", "b", "c", "d"] });

test("una comparativa por categoría y coche, sin variantes ni piezas opuestas, y análisis sin repetir", () => {
  const catalogo = [
    p("a", "alfombrillas", "Alfombrillas goma Acme para Kia EV3 impermeables", 5000, "Kia EV3"),
    p("b", "alfombrillas", "Moqueta bordada Zeta juego completo Kia EV3", 6000, "Kia EV3"),
    p("c", "alfombrillas", "Alfombrillas goma Acme para Leapmotor B10", 5000, "Leapmotor B10"),
    p("d", "otros", "Cosa", 100),
    p("e", "otros", "Otra", 100),
  ];
  const r = propuestasPropias(catalogo, "");
  assert.deepEqual(r.filter((x) => x.que === "Comparativa").map((x) => x.slugs.sort()), [["a", "b"]]);
  assert.equal(propuestasPropias(catalogo, 'slugs: ["a", "b"]').filter((x) => x.que === "Comparativa").length, 0);
  // lo que ya sale en una guía no se analiza
  assert.ok(!propuestasPropias(catalogo, '"a"').some((x) => x.que === "Análisis" && x.slugs[0] === "a"));
  assert.ok(clon({ titulo: "Ywooon Alerón para Kia EV3 2025 2026 (Fibra de Carbono Mate)" }, { titulo: "Ywooon Alerón para Kia EV3 2025 2026 (Fibra Carbon Brillante)" }));
  const tresW = [p("x", "alfombrillas", "3W Alfombrillas de Coche y Maletero Compatible con Kia EV3", 9000, "Kia EV3"), p("y", "alfombrillas", "3W Juego de Alfombrillas para Kia EV3", 8000, "Kia EV3")];
  assert.equal(propuestasPropias(tresW, "").filter((x) => x.que === "Análisis").length, 1);
  const opuestas = [p("f", "fundas", "Fundas delanteras Kia EV3", 5000, "Kia EV3"), p("t", "fundas", "Funda trasera banco Kia EV3", 5000, "Kia EV3")];
  assert.equal(propuestasPropias(opuestas, "").filter((x) => x.que === "Comparativa").length, 0);
});

const buena = {
  publicar: true, motivo: "", slug: "alfombrillas-kia-ev3-comparativa", titulo: "Alfombrillas para Kia EV3: cuál elegir",
  h1: "Alfombrillas para el Kia EV3", descripcion: "Comparamos dos juegos de alfombrillas a medida para el Kia EV3 con lo que dice cada ficha: material y para quién.",
  resumen: "Dos juegos, cara a cara.", intro: ["Uno.", "En corto: depende."], slugs: ["a", "b"], nombres: ["A", "B"],
  filas: [["Material", "Goma", "Moqueta"], ["Piezas", "No consta", "No consta"], ["Para quién", "Barro", "Confort"]], tituloLista: "",
  comoElegir: ["Mira tu año.", "Mira el material.", "Piensa en el uso."], preguntas: [{ pregunta: "¿Vale para el GT?", respuesta: "No consta en la ficha." }],
};
const contexto = { productos: [p("a", "alfombrillas", "A", 1), p("b", "alfombrillas", "B", 1)], fuente: "Kia EV3", slugsUsados: new Set() };

test("validación: pasa con datos de ficha y rechaza precios y números inventados", () => {
  assert.deepEqual(validarGuia(buena, contexto), []);
  const mala = { ...buena, intro: ["Cuesta 30 €.", "Lo hemos probado 2 semanas."] };
  const errores = validarGuia(mala, contexto).join(" ");
  assert.match(errores, /precios/);
  assert.match(errores, /no hemos probado/);
  assert.match(errores, /número 30/);
});

test("la guía sale con fecha de publicación de hoy", () => {
  const g = construirGuia(buena, { productos: contexto.productos, nombreCategoria: () => "Alfombrillas", fecha: "2026-12-18" });
  assert.equal(g.publicar, "2026-12-18");
  assert.deepEqual(g.comparativa.slugs, ["a", "b"]);
  assert.equal(g.bloques[0].categoria, "alfombrillas");
});

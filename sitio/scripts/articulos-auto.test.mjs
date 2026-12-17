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

// ───── temas por búsquedas reales de Google (lib/temas-busquedas.mjs) ─────
import { demandaDe, numerosPermitidos, temasDeBusquedas, validarTema } from "./lib/temas-busquedas.mjs";

test("las búsquedas de Google deciden los temas: top con 4+ productos, guía con 2-3, nada sin productos", () => {
  const busquedas = { "byd-atto-2": ["byd atto 2 opiniones", "funda llave byd atto 2", "protector pantalla byd atto 2", "protector pantalla byd atto 2 dmi", "fundas asientos byd atto 2", "byd atto 2 maletero litros"] };
  const d = demandaDe(busquedas["byd-atto-2"]);
  assert.deepEqual(d.map((x) => x.tema), ["pantalla", "llaves", "fundas"]);
  assert.equal(d[0].principal, "protector pantalla byd atto 2");
  assert.deepEqual(d[0].relacionadas, ["protector pantalla byd atto 2 dmi"]);
  const catalogo = [
    p("l1", "llaves", "Funda llave silicona Acme BYD Atto 2 negra", 1000, "BYD Atto 2"),
    p("l2", "llaves", "Carcasa TPU Zeta para mando BYD Atto 2", 1200, "BYD Atto 2"),
    p("p1", "pantalla", "Protector pantalla cristal Alfa BYD Atto 2 navegador", 1500, "BYD Atto 2"),
    p("p2", "pantalla", "Lámina mate Beta para pantalla central BYD Atto 2", 1400, "BYD Atto 2"),
    p("p3", "pantalla", "Gamma vidrio templado 9H display Atto 2 BYD", 1300, "BYD Atto 2"),
    p("p4", "pantalla", "Delta film antirreflejos consola multimedia BYD Atto 2", 1600, "BYD Atto 2"),
    p("f1", "fundas", "Fundas asiento universales Omega", 3000, ""),
  ];
  const coches = [{ id: "byd-atto-2", nombre: "BYD Atto 2", puesto: 6 }];
  const t = temasDeBusquedas({ coches, busquedas, catalogo });
  assert.deepEqual(t.map((x) => [x.que, x.tema, x.slugs.length]), [["Top", "pantalla", 4], ["Guía", "llaves", 2]]);
  // ya escrito: ni la misma búsqueda ni los mismos productos
  assert.equal(temasDeBusquedas({ coches, busquedas, catalogo, hechas: new Set(["protector pantalla byd atto 2"]) }).length, 1);
  assert.equal(temasDeBusquedas({ coches, busquedas, catalogo, escritas: [["l1", "l2"]] }).length, 1);
  const top = t[0];
  assert.ok(numerosPermitidos(top).includes("4") && numerosPermitidos(top).includes("2"));
  const g = { titulo: "Los 4 mejores protectores de pantalla para el BYD Atto 2", h1: "Protector de pantalla del BYD Atto 2", slug: "mejores-protectores-pantalla-byd-atto-2", slugs: ["p1", "p2", "p3", "p4"] };
  assert.deepEqual(validarTema(g, top), []);
  assert.ok(validarTema({ ...g, slugs: ["p1", "p2", "p3"] }, top).some((e) => e.includes("dice 4")));
  assert.ok(validarTema({ ...g, titulo: "Protectores para tu coche", h1: "Protectores" }, top).length >= 2);
  assert.ok(validarTema({ ...g, slug: "fundas-llave-byd-atto-2" }, t[1]).some((e) => e.includes("-guia")));
});

test("las guías de búsqueda guardan el coche y la búsqueda", () => {
  const prod = [p("l1", "llaves", "Funda llave", 1000, "BYD Atto 2"), p("l2", "llaves", "Carcasa llave", 1000, "BYD Atto 2")];
  const g = construirGuia(
    { slug: "funda-llave-byd-atto-2-guia", titulo: "t", h1: "h", descripcion: "d", resumen: "r", intro: ["i"], slugs: ["l1", "l2"], nombres: ["a", "b"], filas: [], comoElegir: [], preguntas: [] },
    { productos: prod, nombreCategoria: () => "Fundas de llave", fecha: "2026-12-18", tema: { busqueda: "funda llave byd atto 2", coche: { id: "byd-atto-2", nombre: "BYD Atto 2" } } },
  );
  assert.equal(g.version, "byd-atto-2");
  assert.equal(g.busqueda, "funda llave byd atto 2");
  assert.deepEqual(g.bloques, [{ titulo: "Más fundas de llave para BYD Atto 2", version: "byd-atto-2", categoria: "llaves" }]);
});

test("las búsquedas de otra versión del coche no dan temas", () => {
  const catalogo = [p("l1", "llaves", "Funda llave silicona Acme BYD Seal negra", 1000, "BYD Seal"), p("l2", "llaves", "Carcasa TPU Zeta para mando BYD Seal", 1200, "BYD Seal")];
  const coches = [{ id: "byd-seal", nombre: "BYD Seal", puesto: 13, excluir: ["seal u"] }];
  assert.equal(temasDeBusquedas({ coches, busquedas: { "byd-seal": ["funda llave byd seal u dm i"] }, catalogo }).length, 0);
  assert.equal(temasDeBusquedas({ coches, busquedas: { "byd-seal": ["funda llave byd seal u dm i", "funda llave byd seal"] }, catalogo })[0].busqueda, "funda llave byd seal");
});

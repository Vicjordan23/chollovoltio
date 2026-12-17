// Temas de artículos sacados de lo que la gente busca en Google de cada coche (17/12/2026, vic: «sobre todo necesitamos
// saber qué busca la gente por Google y a partir de ahí hacer los artículos ad hoc»). Funciones puras: se prueban en
// articulos-auto.test.mjs.
//
// Entrada: src/datos/coches-top.json (los 20 eléctricos más vendidos), src/datos/busquedas-google.json (sus sugerencias
// de búsqueda, scripts/busquedas-google.mjs) y el catálogo. Salida: propuestas para articulos-auto.mjs, de dos tipos:
//   - «Top»: «Los N mejores … para el <coche>» cuando hay 4 o más productos distintos de ese coche y ese tipo (N ≤ 5).
//   - «Guía»: guía de compra que responde a la búsqueda cuando hay 2 o 3.
// Alfombrillas, consola y maletero no salen aquí: ya tienen su «Los mejores» por modelo en rankings.ts y sus comparativas.
import { clon } from "./articulos-auto.mjs";

/** Tipo de producto → qué búsquedas de Google lo piden y cómo se llama en un título. */
export const TEMAS = {
  pantalla: { re: /protector.{0,10}pantalla|cristal templado/, nombre: "protectores de pantalla", genero: "m" },
  fundas: { re: /funda.{0,6}asiento/, nombre: "fundas de asiento", genero: "f" },
  llaves: { re: /funda.{0,10}llave|carcasa.{0,10}llave/, nombre: "fundas de llave", genero: "f" },
  carga: { re: /cargador(?! inal)|cable/, nombre: "cargadores y cables de carga", genero: "m" },
};

/** Lo que piden las búsquedas de un coche, por tema: [{ tema, principal, relacionadas, demanda }]. */
export function demandaDe(busquedas) {
  const salida = [];
  for (const [tema, { re }] of Object.entries(TEMAS)) {
    const coinciden = busquedas.map((q, i) => ({ q, i })).filter(({ q }) => re.test(q));
    if (!coinciden.length) continue;
    // las sugerencias vienen ordenadas por popularidad: cuenta más lo que sale antes
    const demanda = coinciden.reduce((s, { i }) => s + 1 / (1 + i / 20), 0);
    salida.push({ tema, principal: coinciden[0].q, relacionadas: coinciden.slice(1, 7).map((x) => x.q), demanda });
  }
  return salida.sort((a, b) => b.demanda - a.demanda);
}

/**
 * Propuestas de artículos por búsquedas reales, de más a menos interés (demanda × ventas del coche).
 * `hechas`: búsquedas que ya tienen artículo (campo `busqueda` de guias-auto.json). `escritas`: listas de slugs de las
 * comparativas que ya existen, para no repetir productos.
 */
export function temasDeBusquedas({ coches, busquedas, catalogo, hechas = new Set(), escritas = [] }) {
  const propuestas = [];
  for (const coche of coches) {
    const lista = (busquedas[coche.id] ?? []).filter((q) => !(coche.excluir ?? []).some((x) => q.includes(x)));
    for (const d of demandaDe(lista)) {
      if (hechas.has(d.principal)) continue;
      const productos = catalogo
        .filter((p) => p.modelos === coche.nombre && p.categoria === d.tema && (p.puntos?.length ?? 0) >= 3)
        .sort((a, b) => (b.puntos?.length ?? 0) - (a.puntos?.length ?? 0) || (a.precioTienda ?? 0) - (b.precioTienda ?? 0));
      const distintos = productos.filter((p, i) => !productos.slice(0, i).some((q) => clon(p, q)));
      if (distintos.length < 2) continue;
      const que = distintos.length >= 4 ? "Top" : "Guía";
      const elegidos = distintos.slice(0, que === "Top" ? 5 : 3);
      const slugs = elegidos.map((p) => p.slug);
      if (escritas.some((s) => s.filter((x) => slugs.includes(x)).length >= 2)) continue;
      propuestas.push({
        que,
        nombre: `${coche.nombre} · ${d.principal}: ${elegidos.map((p) => p.titulo).join(" · ")}`,
        slugs,
        busqueda: d.principal,
        relacionadas: d.relacionadas,
        coche: { id: coche.id, nombre: coche.nombre },
        tema: d.tema,
        interes: d.demanda * (1 + Math.max(0, 25 - (coche.puesto ?? 25)) / 20),
      });
    }
  }
  return propuestas.sort((a, b) => b.interes - a.interes);
}

/** Instrucciones extra para el redactor cuando el artículo sale de una búsqueda real. */
export function pedidoTema(p) {
  const tema = TEMAS[p.tema];
  const n = p.slugs.length;
  const articulo = tema.genero === "f" ? "Las" : "Los";
  const comun = `
Este artículo responde a lo que la gente busca en Google: «${p.busqueda}».${p.relacionadas.length ? ` Otras búsquedas reales relacionadas: ${p.relacionadas.map((q) => `«${q}»`).join(", ")}.` : ""}
- El titulo y el h1 deben usar las palabras de esa búsqueda (con el coche: ${p.coche.nombre}), escritas con naturalidad.
- Si alguna búsqueda relacionada es una pregunta que las fichas permiten responder, úsala como pregunta frecuente. Si no, no la uses.`;
  if (p.que === "Top")
    return `${comun}
- Es un artículo «${articulo} ${n} mejores ${tema.nombre} para el ${p.coche.nombre}»: el titulo empieza por «${articulo} N mejores» con N = el número de productos que dejes en slugs (de 3 a ${n}).
- slug: empieza por «mejores-» e incluye el coche (no termina en «-comparativa»).`;
  return `${comun}
- Es una GUÍA DE COMPRA para quien busca eso: el slug termina en «-guia» (no en «-comparativa»).`;
}

/** Comprobaciones extra de un artículo de búsqueda (se suman a validarGuia). */
export function validarTema(guia, p) {
  const errores = [];
  if (p.que === "Top") {
    const m = guia.titulo.match(/^(?:los|las)\s+(\d+)\s+mejores\b/i);
    if (!m) errores.push(`el título debe empezar por «Los N mejores» o «Las N mejores»: «${guia.titulo}»`);
    else if (Number(m[1]) !== guia.slugs.length) errores.push(`el título dice ${m[1]} y hay ${guia.slugs.length} productos en slugs`);
    if (guia.slugs.length < 3) errores.push("un «Los N mejores» necesita al menos 3 productos");
    if (!guia.slug.startsWith("mejores-")) errores.push("el slug debe empezar por «mejores-»");
  } else if (!guia.slug.endsWith("-guia")) errores.push("el slug debe terminar en «-guia»");
  const sinAcentos = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const marcaModelo = sinAcentos(p.coche.nombre).split(" ").slice(1).join(" ");
  if (!sinAcentos(`${guia.titulo} ${guia.h1}`).includes(marcaModelo)) errores.push(`el título o el h1 deben nombrar el ${p.coche.nombre}`);
  return errores;
}

/** Números que puede llevar el texto además de los de las fichas: el del título del top y los del coche y la búsqueda. */
export function numerosPermitidos(p) {
  return [String(p.slugs.length), ...[3, 4, 5].map(String).filter((x) => Number(x) <= p.slugs.length), ...(`${p.coche.nombre} ${p.busqueda}`.match(/\d+/g) ?? [])];
}

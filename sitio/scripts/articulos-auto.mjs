// Artículos automáticos de chollovoltio.es (17/12/2026, Vic: «los que sean necesarios, máximo 5 al día, en todas las webs»).
// Lo lanza el workflow «Artículos automáticos» una vez al día. Cuenta lo que el calendario ya publica hoy (guias-nuevas.ts,
// rankings.ts) y escribe el resto hasta 5 con temas que faltan: comparativas por categoría y coche, y análisis de
// productos sin guía. Escribe src/datos/guias-auto.json; lo que no tiene sentido va a scripts/articulos-descartados.json.
//
// Redacta Gemini (GEMINI_API_KEY, gratis, las claves de los vídeos): reparto de claves y modelos, y reintentos, en
// lib/gemini.mjs. Solo con datos de las fichas: el texto pasa por validarGuia. Los días buenos se guardan artículos en
// scripts/articulos-reserva.json y sale uno el día que no hay ninguno (lib/reserva.mjs).
//
// Desde el 17/12/2026 lo primero son los temas de búsquedas reales de Google de los 20 eléctricos más vendidos
// (lib/temas-busquedas.mjs: «Los N mejores … para <coche>» y guías de compra); después, los temas propios de siempre.
//
// Uso: node scripts/articulos-auto.mjs [--prueba]   (--prueba: no escribe nada, enseña una guía)
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { clavePropuesta, comparativasEscritas, construirGuia, fichaTexto, propuestasPropias, validarGuia } from "./lib/articulos-auto.mjs";
import { crearGemini, separarClaves } from "./lib/gemini.mjs";
import { RESERVA, sacarDeReserva, vaALaReserva } from "./lib/reserva.mjs";
import { numerosPermitidos, pedidoTema, temasDeBusquedas, validarTema } from "./lib/temas-busquedas.mjs";

const SRC = new URL("../src/", import.meta.url);
const AUTO = new URL("datos/guias-auto.json", SRC);
const DESCARTES = new URL("./articulos-descartados.json", import.meta.url);
const RESERVADAS = new URL("./articulos-reserva.json", import.meta.url);
const PRUEBA = process.argv.includes("--prueba");
/** 1 al día desde el 25/12/2026 (antes 5): Google estaba rechazando páginas nuevas. */
const MAXIMO = Number(process.env.MAXIMO || 1);
const hoy = process.env.HOY || new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());

const leer = (url) => JSON.parse(readFileSync(url, "utf8"));
const CATEGORIAS = Object.fromEntries([...readFileSync(new URL("core/categorias.ts", SRC), "utf8").matchAll(/id: "([^"]+)", nombre: "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const nombreCategoria = (id) => CATEGORIAS[id] ?? "Accesorios";

/** Todo el texto de las guías (a mano, programadas y automáticas). */
function textoGuias(auto) {
  let texto = JSON.stringify(auto, null, 1);
  for (const f of readdirSync(new URL("lib/", SRC))) if (/^(guias|rankings|comparativas).*\.ts$/.test(f)) texto += readFileSync(new URL(`lib/${f}`, SRC), "utf8");
  return texto;
}
const slugsUsados = (texto) => new Set([...texto.matchAll(/"?slug"?\s*:\s*[`"]([a-z0-9-]+)[`"]/g)].map((m) => m[1]));

/** Cuántas piezas con fecha salen hoy: las de los .ts y, si hay, las de guias-busquedas.json que no estén ya en un .ts. */
function programadasHoy() {
  let texto = "";
  for (const f of readdirSync(new URL("lib/", SRC))) if (/^(guias|rankings).*\.ts$/.test(f)) texto += readFileSync(new URL(`lib/${f}`, SRC), "utf8");
  const busquedas = new URL("datos/guias-busquedas.json", SRC);
  const usados = slugsUsados(texto);
  const deBusquedas = existsSync(busquedas) ? leer(busquedas).filter((g) => g.publicar === hoy && !usados.has(g.slug)).length : 0;
  return texto.split(`publicar: "${hoy}"`).length - 1 + deBusquedas;
}

const EJEMPLO = {
  slug: "alfombrillas-kia-ev3-comparativa",
  titulo: "Alfombrillas para Kia EV3: cuál elegir (comparativa)",
  h1: "Alfombrillas para el Kia EV3: goma, TPE o moqueta",
  descripcion: "Comparamos alfombrillas a medida para el Kia EV3 con lo que dice cada ficha: material, piezas, sujeción y para quién encaja cada una.",
  resumen: "Qué cambia entre las alfombrillas a medida del Kia EV3.",
  intro: ["Todas dicen ser a medida, pero no protegen igual: cambia el material, cuántas piezas trae el juego y cómo se sujetan.", "En corto: si te preocupa el agua y el barro, borde alto; si buscas confort, moqueta."],
  nombres: ["Juego de goma", "Juego de TPE"],
  filas: [["Material", "Goma", "TPE"], ["Piezas", "4", "No consta"], ["Para quién", "Uso diario con barro", "Quien quiere borde alto"]],
  comoElegir: ["Comprueba que la ficha nombre tu coche y su año.", "Mira cuántas piezas trae el juego.", "Fíjate en cómo se sujeta al suelo."],
  preguntas: [{ pregunta: "¿Valen para la versión GT?", respuesta: "Solo si la ficha lo dice; si no consta, pregunta al vendedor." }],
};

const ESQUEMA_CLAVES = ["publicar", "motivo", "slug", "titulo", "h1", "descripcion", "resumen", "intro", "slugs", "nombres", "filas", "tituloLista", "comoElegir", "preguntas"];
const TIPOS = { publicar: "boolean", motivo: "string", slug: "string", titulo: "string", h1: "string", descripcion: "string", resumen: "string", tituloLista: "string" };

function pedido(tipo, fuente, ejemplo, tema = null) {
  return `Eres el editor de chollovoltio.es, una web española de accesorios para coches eléctricos (Kia, BYD, Renault, Leapmotor... y universales) con enlaces de afiliado de Amazon.
Escribe ${tipo === "comparativa" ? (tema ? "un ARTÍCULO que compara estos productos" : "una COMPARATIVA entre estos productos") : "un ANÁLISIS de este producto"} en español de España, tono cercano y útil, frases cortas.

Reglas que no se pueden saltar:
- Usa SOLO lo que dicen las fichas de abajo. Si un dato no consta en una ficha, escribe «No consta». No inventes medidas, materiales ni compatibilidades.
- No digas que lo has probado ni des puntuaciones o un ganador absoluto: di para quién encaja cada uno.
- Sin precios, sin «€» y sin enlaces: el precio y el botón de compra los pone la página.
- No escribas ningún número que no aparezca tal cual en las fichas (ni años, ni litros, ni piezas).
- Si los productos no resuelven la misma necesidad y compararlos no ayuda al lector, devuelve publicar=false con el motivo y deja el resto vacío.
- ${tipo === "comparativa" ? `En slugs pon los productos que de verdad se comparan (${tema?.que === "Top" ? `3 a ${tema.slugs.length}` : "2 a 4"}, de la lista): deja fuera el que no sea el mismo tipo de pieza o no valga para el mismo coche.` : "En slugs pon solo el slug del producto."}
- slug: en minúsculas con guiones, describe el contenido${tema ? "" : ` y ${tipo === "comparativa" ? "termina en «-comparativa»" : "empieza por «review-»"}`}.
- titulo (máx. 70 caracteres, con el coche si es para uno concreto), h1, descripcion (100-160 caracteres, para Google), resumen (una frase para la tarjeta).
- intro: 2 párrafos; el segundo da la respuesta corta («En corto: ...»).
- nombres: nombre corto de cada producto (2-4 palabras), en el mismo orden que slugs.
- filas: de 4 a 6 filas [etiqueta, valor del producto 1, valor del producto 2...]; la última «Para quién».
- comoElegir: 3 a 5 consejos concretos.${tipo === "analisis" ? " Empieza cada uno por «A favor:» o «A tener en cuenta:», y pon tituloLista «A favor y a tener en cuenta»." : " tituloLista vacío."}
- preguntas: 1 a 3 preguntas frecuentes reales con respuesta basada en la ficha (no preguntes si los enlaces son de afiliado).

${tema ? pedidoTema(tema) + "\n\n" : ""}Ejemplo del estilo (otra guía):
${JSON.stringify(ejemplo, null, 1)}

FICHAS:
${fuente}

Devuelve solo JSON con las claves: ${ESQUEMA_CLAVES.join(", ")}.`;
}

let gemini;
/** Pide el artículo a Gemini y deja el JSON con todas las claves y tipos esperados. */
async function redactar(texto) {
  const claves = separarClaves(process.env.GEMINI_API_KEY);
  if (!claves.length) throw new Error("Falta el secreto GEMINI_API_KEY en el repositorio.");
  gemini ??= crearGemini({ claves });
  const g = await gemini(texto);
  const limpio = Object.fromEntries(ESQUEMA_CLAVES.map((k) => [k, g?.[k] ?? (TIPOS[k] === "boolean" ? false : TIPOS[k] === "string" ? "" : [])]));
  limpio.preguntas = (Array.isArray(limpio.preguntas) ? limpio.preguntas : []).filter((q) => q?.pregunta && q?.respuesta);
  limpio.filas = (Array.isArray(limpio.filas) ? limpio.filas : []).filter(Array.isArray).map((f) => f.map(String));
  for (const k of ["intro", "slugs", "nombres", "comoElegir"]) if (!Array.isArray(limpio[k])) limpio[k] = [];
  return limpio;
}

async function escribir(tipo, productos, auto, texto, tema = null) {
  const fuente = productos.map(fichaTexto).join("\n\n");
  const ejemplo = auto.at(-1) ?? EJEMPLO;
  const usados = slugsUsados(texto);
  let peticion = pedido(tipo, fuente, ejemplo, tema);
  let errores = [];
  for (let intento = 1; intento <= 2; intento++) {
    const guia = await redactar(peticion);
    if (!guia.publicar) return { descartar: guia.motivo || "El redactor no lo ve útil." };
    errores = validarGuia(guia, { productos, fuente, slugsUsados: usados, extraNumeros: tema ? numerosPermitidos(tema) : [] });
    if (tema) errores.push(...validarTema(guia, tema));
    if (!errores.length) return { nueva: construirGuia(guia, { productos: productos.filter((p) => guia.slugs.includes(p.slug)), nombreCategoria, fecha: hoy, tema }) };
    console.log(`Intento ${intento} no pasa las comprobaciones:\n- ${errores.join("\n- ")}`);
    peticion = `${pedido(tipo, fuente, ejemplo, tema)}\n\nTu versión anterior tenía estos fallos; corrígelos todos:\n- ${errores.join("\n- ")}\n\nVersión anterior:\n${JSON.stringify(guia)}`;
  }
  return { fallo: errores };
}

async function main() {
  const auto = leer(AUTO);
  const descartes = leer(DESCARTES);
  const reserva = leer(RESERVADAS);
  const catalogo = leer(new URL("datos/oficiales.json", SRC));
  const coches = leer(new URL("datos/coches-top.json", SRC)).modelos;
  const busquedas = leer(new URL("datos/busquedas-google.json", SRC)).modelos;
  const porSlug = new Map(catalogo.map((p) => [p.slug, p]));
  const yaHoy = programadasHoy() + auto.filter((g) => g.publicar === hoy).length;
  const cupo = PRUEBA ? 1 : Math.max(0, MAXIMO - yaHoy);
  console.log(`Hoy ${hoy}: ${yaHoy} ya publicados o programados; se escriben hasta ${cupo}.`);
  const nuevas = [];
  let pendiente = false; // faltan artículos por culpa de Gemini: el workflow lo vuelve a intentar más tarde
  const intentadas = new Set();
  while (nuevas.length < cupo || reserva.length < RESERVA) {
    const texto = textoGuias([...auto, ...reserva]);
    const hechas = new Set([...auto, ...reserva].map((g) => g.busqueda).filter(Boolean));
    const temas = temasDeBusquedas({ coches, busquedas, catalogo, hechas, escritas: comparativasEscritas(texto) });
    const p = [...temas, ...propuestasPropias(catalogo, texto)].find((x) => !descartes[clavePropuesta(x.slugs)] && !intentadas.has(clavePropuesta(x.slugs)));
    if (!p) break;
    const clave = clavePropuesta(p.slugs);
    intentadas.add(clave);
    const tipo = p.que === "Análisis" ? "analisis" : "comparativa";
    console.log(`\nToca ${tipo}: ${p.nombre}`);
    let r;
    try {
      r = await escribir(tipo, p.slugs.map((s) => porSlug.get(s)), auto, texto, p.busqueda ? p : null);
    } catch (e) {
      if (e.sinCuota) { pendiente = nuevas.length < cupo; console.log(`::warning::${e.message} Se para aquí con ${nuevas.length} escritas.`); break; }
      throw e;
    }
    if (r.descartar || r.fallo) {
      descartes[clave] = { fecha: hoy, motivo: r.descartar ?? "No pasó las comprobaciones de datos." };
      console.log(`No se escribe: ${descartes[clave].motivo}`);
      continue;
    }
    if (PRUEBA) { console.log(JSON.stringify(r.nueva, null, 2)); return; }
    if (vaALaReserva(yaHoy + nuevas.length, reserva.length)) {
      const { publicar, ...sinFecha } = r.nueva;
      reserva.push(sinFecha);
      console.log(`A la reserva (${reserva.length}): ${r.nueva.titulo}`);
      continue;
    }
    auto.push(r.nueva);
    nuevas.push(r.nueva);
    console.log(`::notice::Nueva guía: https://chollovoltio.es/guias/${r.nueva.slug}`);
  }
  if (PRUEBA) return;
  if (!yaHoy && !nuevas.length) {
    const g = sacarDeReserva(reserva, { enCatalogo: new Set(porSlug.keys()), slugsUsados: slugsUsados(textoGuias(auto)) });
    if (g) {
      const guia = { ...g, publicar: hoy };
      auto.push(guia);
      nuevas.push(guia);
      console.log(`::notice::Sale un artículo de la reserva: ${g.titulo} (quedan ${reserva.length})`);
    }
  }
  writeFileSync(RESERVADAS, `${JSON.stringify(reserva, null, 2)}\n`);
  writeFileSync(DESCARTES, `${JSON.stringify(descartes, null, 2)}\n`);
  writeFileSync(AUTO, `${JSON.stringify(auto, null, 2)}\n`);
  const titulo = nuevas.length === 1 ? nuevas[0].titulo : `${nuevas.length} artículos nuevos`;
  writeFileSync(process.env.GITHUB_OUTPUT || "/dev/null", `n=${nuevas.length}\ntitulo=${titulo}\npendiente=${pendiente ? "si" : ""}\n`, { flag: "a" });
  console.log(`Escritas hoy: ${nuevas.length}.`);
}

main().catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });

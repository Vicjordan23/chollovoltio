// Convierte catalogo.json (raíz del repo, lo actualiza buscar.py cada día) en los datos que usa la web.
// Se ejecuta antes de cada build (prebuild). Sin dependencias.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const DATOS = join(AQUI, "..", "src", "datos");
const CATALOGO = process.env.CATALOGO ?? join(AQUI, "..", "..", "catalogo.json");

/** Regla de chollo de la marca: al menos un 10 % y 2 € de rebaja sobre el precio anterior de Amazon. */
export const MIN_PCT = 10;
export const MIN_AHORRO = 200;

export function esChollo(p) {
  if (!p.antes || p.antes <= p.p) return false;
  const ahorro = p.antes - p.p;
  return ahorro >= MIN_AHORRO && (ahorro * 100) / p.antes >= MIN_PCT;
}

export const slug = (t) =>
  t
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Título legible: corta en el primer separador fuerte y, si sigue largo, en una palabra. */
export function corto(t, maximo = 78) {
  t = t.replace(/\s+/g, " ").replace(/[\[\]]/g, "").trim();
  for (const sep of [" | ", " – ", " - ", ", ", " (", ": "]) {
    const i = t.indexOf(sep, 25);
    if (i > 0 && i <= maximo) {
      t = t.slice(0, i);
      break;
    }
  }
  if (t.length > maximo) t = t.slice(0, maximo).replace(/\s+\S*$/, "");
  return t.replace(/[\s,;:\-(]+$/, "");
}

const CATEGORIA_DE_GRUPO = {
  Carga: "carga",
  Wallbox: "carga",
  "Cargador portátil": "carga",
  "Cargador USB": "cargadores-usb",
  Maletero: "maletero",
  "Soporte móvil": "soportes",
  Cámara: "camaras",
  Inflador: "infladores",
  Aspirador: "aspiradores",
  Parasol: "parasoles",
  Emergencia: "emergencia",
  "Nevera": "neveras",
  "Funda asiento": "fundas",
  "Mascotas": "mascotas",
  "Organizador asiento": "asiento",
  "Accesorios de carga": "accesorios-carga",
  "Arrancador": "arrancadores",
  "Limpieza": "limpieza",
  "Invierno": "invierno",
  "Martillo": "seguridad",
  "Luces interior": "luces",
};

const sinAcentos = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const REGLAS = [
  ["llaves", /funda.{0,20}llave|carcasa.{0,20}llave|cubierta.{0,20}llave|llave.{0,30}(funda|carcasa|silicona|tpu)/],
  ["pantalla", /protector(a|es)? (de |para )?(la )?pantalla|protectora de pantalla|protector pantalla|cluster protector|cockpit protector|cristal templado|screen protector/],
  ["maletero", /^(?!.*(alfombrillas (de )?coche y maletero|alfombrillas y maletero|juego de alfombrillas|alfombrillas tpe premium)).*(alfombrilla[s]? (protectora )?(para |de )?(coche )?maletero|alfombrilla maletero|bandeja de maletero|cubeta maletero|protector maletero)/],
  // Cajas y organizadores que nombran su alfombrilla antideslizante: no son alfombrillas del suelo.
  ["consola", /^(?!.*alfombrillas).*(cajas? de almacenamiento|organizador.{0,15}consola|organizadora de reposabrazos)/],
  ["alfombrillas", /alfombr|tapete|tapis de sol/],
  ["fundas", /funda.{0,25}asiento|fundas? de asientos|cubre ?asientos?/],
  ["consola", /consola|reposabrazos|almacenamiento|organiza|bandeja|bajo asiento/],
  ["carga", /tipo ?2|type ?2|wallbox|cargador portatil|cable de carga/],
  ["luces", /(luz|luces|led).{0,40}(interior|ambiente|ambiental|maletero|puerta|charco|bienvenida)/],
  ["cargadores-usb", /cargador|\busb|inalambric/],
  ["soportes", /soporte (de |para )?(movil|telefono)|magsafe/],
  ["camaras", /dashcam|camara/],
  ["infladores", /inflador|compresor/],
  ["aspiradores", /aspirador/],
  ["parasoles", /parasol/],
  ["emergencia", /\bv16\b|baliza/],
];
/** Tipo de producto → comparativa del menú lateral (src/datos/comparativas.json). */
export const COMPARATIVA_DE = {
  carga: "cables-tipo-2",
  "cargadores-usb": "cargadores-usb-coche",
  alfombrillas: "alfombrillas",
  consola: "organizadores-consola",
  pantalla: "protectores-pantalla",
  soportes: "soportes-movil",
  parasoles: "parasoles",
  maletero: "maletero",
  aspiradores: "aspiradores-coche",
  emergencia: "balizas-v16",
  infladores: "infladores-neumaticos",
  camaras: "camaras-coche",
  "neveras": "neveras-coche",
  "arrancadores": "arrancadores-bateria",
  "seguridad": "martillos-emergencia",
  "invierno": "antihielo-parabrisas",
  "fundas": "fundas-asiento",
  "mascotas": "fundas-perro",
  "asiento": "organizadores-asiento",
  "luces": "luces-interior",
  "accesorios-carga": "bolsas-cable-carga",
  "limpieza": "limpieza-coche",
  "llaves": "fundas-llave",
};

export function categoriaDe(p) {
  if (p.general && CATEGORIA_DE_GRUPO[p.grupo]) return CATEGORIA_DE_GRUPO[p.grupo];
  const t = sinAcentos(p.titulo);
  return REGLAS.find(([, r]) => r.test(t))?.[0] ?? "otros";
}

/**
 * «modelos» de la web. Dos casos en los que el grupo del catálogo se queda corto: un cable Tipo 2 a Tipo 2 vale para
 * cualquier coche, y los adaptadores V2L de BYD sirven a los BYD que nombra el título (Dolphin no es Dolphin Surf).
 */
export function modelosDelProducto(p) {
  if (p.general) return "";
  const t = sinAcentos(p.titulo);
  if (/cable de carga.{0,40}tipo ?2/.test(t) && /tipo ?2 a tipo ?2/.test(t)) return "";
  if (/v2l/.test(t) && p.grupo.startsWith("BYD ")) {
    const otros = [["BYD Seal", /\bseal\b/], ["BYD Atto 3", /\batto ?3\b/]].filter(([n, re]) => n !== p.grupo && re.test(t)).map(([n]) => n);
    return [p.grupo, ...otros].join(", ");
  }
  return p.grupo;
}

/** Lo que distingue a dos productos con el mismo título corto: el número de unidades o el color y acabado. */
const DISTINTIVO = /(pack (?:de )?\d+(?: unidades)?|anti-reflejos|\bclaro\b|transparente|carbono|azul brillante|plateado brillante|noche artica|negro mate|negro y azul|negro y naranja|\bnegro\b|\bblanco\b|\bgris oscuro\b|\bgris\b|\bmarron\b|\bnaranja\b|\bmagnetico\b|modelo de clip)/g;
export function distinguir(oficiales) {
  const grupos = Map.groupBy(oficiales, (c) => c.titulo);
  for (const [titulo, lista] of grupos) {
    if (lista.length < 2) continue;
    const final = lista.map((c) => {
      const cola = c.tituloCompleto.slice(titulo.length);
      const m = [...sinAcentos(cola).matchAll(DISTINTIVO)].at(-1);
      return m && sinAcentos(cola).length === cola.length ? cola.slice(m.index, m.index + m[0].length).toLowerCase() : "";
    });
    // Solo si cada uno queda con un nombre distinto; uno puede ir sin coletilla.
    if (new Set(final).size === lista.length) lista.forEach((c, i) => final[i] && (c.titulo = `${titulo} (${final[i]})`));
  }
  return oficiales;
}

const limpio = (t) => t.replace(/\s+/g, " ").trim();

export function convertir(catalogo) {
  const hoy = catalogo.reduce((m, p) => (p.f > m ? p.f : m), "");
  const usados = new Set();
  const oficiales = catalogo.map((p) => {
    const titulo = corto(p.titulo);
    let s = slug(titulo).split("-").slice(0, 9).join("-");
    if (usados.has(s)) s = `${s}-${p.asin.toLowerCase()}`;
    usados.add(s);
    const categoria = categoriaDe(p);
    return {
      id: p.asin,
      slug: s,
      tienda: "amazon",
      categoria,
      titulo,
      tituloCompleto: limpio(p.titulo),
      descripcion: limpio(p.puntos?.[0] ?? "").slice(0, 400),
      modelos: modelosDelProducto(p),
      enlace: `https://www.amazon.es/dp/${p.asin}`,
      foto: p.foto,
      fotos: p.fotos ?? [p.foto],
      precioTienda: p.p,
      desde: false,
      fecha: p.f,
      hora: p.h,
      tipo: COMPARATIVA_DE[categoria] ?? categoria,
      puntos: (p.puntos ?? []).map(limpio).filter(Boolean).slice(0, 5),
    };
  });
  distinguir(oficiales);
  const ofertas = catalogo
    .filter(esChollo)
    .map((p) => ({ asin: p.asin, ahora: p.p, antes: p.antes, pct: Math.round(((p.antes - p.p) * 100) / p.antes), ref: "antes", flash: false, fin: "" }))
    .sort((a, b) => b.pct - a.pct);
  const bajadas = Object.fromEntries(catalogo.filter((p) => p.antes && p.antes > p.p).map((p) => [p.asin, { antes: p.antes, fecha: p.f }]));
  const cuenta = new Map();
  for (const p of catalogo) if (!p.general) cuenta.set(p.grupo, (cuenta.get(p.grupo) ?? 0) + 1);
  const modelos = [...cuenta]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([nombre, n]) => ({ id: slug(nombre), nombre, marca: nombre.split(" ")[0], n }));
  return { hoy, oficiales, ofertas, bajadas, modelos };
}

const json = (v) => JSON.stringify(v, null, 1) + "\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const catalogo = JSON.parse(readFileSync(CATALOGO, "utf8"));
  const { hoy, oficiales, ofertas, bajadas, modelos } = convertir(catalogo);
  mkdirSync(DATOS, { recursive: true });
  writeFileSync(join(DATOS, "oficiales.json"), json(oficiales));
  writeFileSync(join(DATOS, "ofertas.json"), json({ f: hoy, items: ofertas }));
  writeFileSync(join(DATOS, "bajadas.json"), json(bajadas));
  writeFileSync(join(DATOS, "modelos.json"), json(modelos));
  writeFileSync(join(DATOS, "stock.json"), json({ f: hoy, items: {} }));
  console.log(`Catálogo: ${oficiales.length} productos, ${ofertas.length} chollos, ${modelos.length} modelos (${hoy}).`);
}

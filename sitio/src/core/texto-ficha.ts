/**
 * Texto propio de cada ficha, generado en el momento (build/render) solo con datos reales del catálogo: título,
 * compatibilidad que declara la tienda, categoría, tienda, precio y código, estadísticas del propio catálogo y, si
 * existen, opiniones reales de compradores o un cambio de precio registrado. Función pura: nada se guarda en
 * oficiales.json (el importador diario lo reescribe).
 *
 * Reglas: no se inventan especificaciones, materiales, puntuaciones ni urgencia. Lo que sale del título se atribuye al
 * título de la tienda; los consejos de compra son comprobaciones genéricas («mira que…»), no afirmaciones sobre el producto.
 */
import { nombreCategoria, type IdCategoria } from "./categorias";
import { etiquetasDe, versionesDe, VERSIONES, nombreVersion, type IdVersion } from "./modelos";
import { formatoEuros, porcentajeAhorro, precioFinal } from "./precio";
import type { PreguntaFrecuente } from "./seo";
import { TIENDAS, type IdTienda } from "./tiendas";

export const MIN_PALABRAS = 120;
export const MAX_PALABRAS = 250;

/** Lo mínimo de una ficha que necesita el generador (un `CholloOficial` ya lo cumple). */
export interface EntradaFicha {
  id: string;
  slug: string;
  tienda: IdTienda;
  categoria: IdCategoria;
  titulo: string;
  modelos: string;
  /** Precio en tienda en céntimos, antes del código. */
  precioTienda: number;
  desde: boolean;
  /** Fecha del precio, aaaa-mm-dd. */
  fecha: string;
}

/** Datos opcionales que, si existen, añaden un bloque (nunca se inventan). */
export interface ExtrasFicha {
  /** Resumen real de opiniones de compradores de Amazon.es (opiniones.json). */
  opinion?: string;
  /** Cambio de precio registrado por el agente de precios (precios de tienda, sin código, en céntimos). */
  historial?: { anterior: number; fechaCambio: string };
}

export interface SeccionTexto {
  id: string;
  titulo: string;
  parrafos: string[];
  puntos: string[];
}

export interface TextoFicha {
  /** Primer párrafo: sirve de descripción del producto en el JSON-LD (se ve en la página). */
  resumen: string;
  secciones: SeccionTexto[];
  faq: PreguntaFrecuente[];
  /** Palabras del cuerpo (párrafos y puntos de las secciones; sin títulos ni FAQ). */
  palabras: number;
}

// ───────────────────────── utilidades ─────────────────────────

export function hash32(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function elegir<T>(opciones: readonly T[], clave: string): T {
  return opciones[hash32(clave) % opciones.length]!;
}

const sinAcentos = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const minuscula1 = (t: string) => (t.length > 0 ? t[0]!.toLowerCase() + t.slice(1) : t);

export function contarPalabras(texto: string): number {
  const t = texto.trim();
  return t ? t.split(/\s+/).length : 0;
}

function recortar(texto: string, max: number): string {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max);
  const ultimo = corte.lastIndexOf(" ");
  const limpiar = (x: string) => x.replace(/[\s,.;:\-–(\[/]+$/, "");
  let r = limpiar(ultimo > max * 0.5 ? corte.slice(0, ultimo) : corte);
  // Sin palabras sueltas al final («…para», «…con», «…mejor»).
  const colgantes = /\s+(?:de|del|la|el|los|las|para|con|y|e|en|a|al|por|un|una|sin|mejor|más|mas|the|for|with|and|of|to|in|on)$/i;
  while (colgantes.test(r)) r = limpiar(r.replace(colgantes, ""));
  return r;
}

/** Algunos títulos importados traen entidades HTML («&amp;»): se decodifican antes de usarlos en el texto. */
function decodificar(t: string): string {
  return t.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&(?:lt|gt);/g, " ");
}

/** Título para usarlo dentro de una frase: sin comillas dentro ni puntos suspensivos; las pulgadas se escriben. */
function tituloCorto(titulo: string): string {
  return recortar(
    decodificar(titulo)
      .replace(/(\d)\s?["″”]/g, "$1 pulgadas")
      .replace(/[«»"“”]/g, ""),
    90,
  );
}

function lista(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

// ───────────────────── datos que cita el título ─────────────────────

const MATERIALES: [RegExp, string][] = [
  [/fibra de carbono|carbon fiber/, "fibra de carbono"],
  [/\bcarbono\b/, "carbono"],
  [/silicona/, "silicona"],
  [/\btpe\b/, "TPE"],
  [/\btpu\b/, "TPU"],
  [/\babs\b/, "ABS"],
  [/\bcuero\b|\bpiel\b/, "cuero o piel"],
  [/microfibra/, "microfibra"],
  [/alcantara/, "alcántara"],
  [/aluminio|aleacion de aluminio/, "aluminio"],
  [/acero inoxidable/, "acero inoxidable"],
  [/cristal templado|vidrio templado/, "cristal templado"],
  [/nailon|nylon/, "nailon"],
  [/\bmadera\b/, "madera"],
  [/neopreno/, "neopreno"],
  [/\bgoma\b|caucho/, "goma"],
  [/\bmetal\b/, "metal"],
];

const CARACTERISTICAS: [RegExp, string][] = [
  [/\bleds?\b/, "LED"],
  [/magnetic[oa]s?/, "magnético"],
  [/inalambric/, "inalámbrico"],
  [/wi-?fi/, "WiFi"],
  [/bluetooth/, "Bluetooth"],
  [/rfid/, "RFID"],
  [/usb-?\s?c\b|type-?\s?c\b|tipo\s?c\b/, "USB-C"],
  [/magsafe/, "MagSafe"],
  [/\bnfc\b/, "NFC"],
  [/antideslizante/, "antideslizante"],
  [/impermeable|waterproof/, "impermeable"],
  [/plegable/, "plegable"],
  [/giratori/, "giratorio"],
  [/ajustable/, "ajustable"],
  [/\brgb\b/, "RGB"],
  [/ambiental/, "luz ambiental"],
  [/trifasic/, "trifásico"],
  [/monofasic/, "monofásico"],
  [/schuko/, "Schuko"],
  [/tipo\s?2|type\s?2/, "conector Tipo 2"],
  [/\bcon app\b|control por app/, "control por app"],
];

const COLORES: [RegExp, string][] = [
  [/\bnegr[oa]s?\b|\bblack\b/, "negro"],
  [/\bblanc[oa]s?\b|\bwhite\b/, "blanco"],
  [/\brojo\b|\brojas?\b/, "rojo"],
  [/\bgris(es)?\b/, "gris"],
  [/\bazul(es)?\b/, "azul"],
  [/\bplata\b|plateado/, "plata"],
  [/\bdorado\b/, "dorado"],
  [/\bnaranja\b/, "naranja"],
  [/\bverde\b/, "verde"],
  [/\bmarron\b/, "marrón"],
  [/\bbeige\b/, "beige"],
];

function coincidencias(t: string, reglas: [RegExp, string][], max: number): string[] {
  const salida: string[] = [];
  for (const [re, etiqueta] of reglas) {
    if (re.test(t) && !salida.includes(etiqueta) && !(etiqueta === "carbono" && salida.includes("fibra de carbono"))) salida.push(etiqueta);
    if (salida.length >= max) break;
  }
  return salida;
}

/** Puntos del título que se pueden afirmar porque están escritos en él. Cada elemento es una línea ya redactada. */
export function datosDelTitulo(tituloOriginal: string): string[] {
  const titulo = decodificar(tituloOriginal);
  const salida: string[] = [];
  const t = sinAcentos(titulo);

  // Piezas
  const variantes = titulo.match(/(\d+(?:\s*\/\s*\d+)+)\s*(?:piezas|pcs|unidades|uds|pzas)/i);
  const piezas = titulo.match(/(\d+)\s*(?:piezas|pcs|unidades|uds|pzas)\b/i);
  const pack = titulo.match(/\bpack de (\d+)/i);
  if (variantes) {
    const n = variantes[1]!.split("/").map((x) => Number(x.trim()));
    salida.push(`Presentación: el título ofrece variantes de ${Math.min(...n)} a ${Math.max(...n)} piezas.`);
  } else if (piezas) salida.push(`Presentación: se vende en ${piezas[1]} ${piezas[1] === "1" ? "pieza" : "piezas"}.`);
  else if (pack) salida.push(`Presentación: pack de ${pack[1]} unidades.`);
  else {
    const conjunto = t.match(/\b(kit|juego|combo|bundle|set)\b/);
    if (conjunto) salida.push(`Presentación: el título lo describe como ${conjunto[1] === "set" ? "set" : conjunto[1]}.`);
  }

  // Medidas y potencias (el número no puede ser parte de «Model 3» ni un año)
  const medidas: string[] = [];
  const re = /(\d+(?:[.,]\d+)?)\s?(kWh|kW|mAh|Hz|mm|cm|pulgadas|"|″|”|W|A|V|m|L|litros)(?![A-Za-z0-9])/g;
  for (const m of titulo.matchAll(re)) {
    const antes = titulo.slice(0, m.index).trimEnd().toLowerCase();
    if (/model[o]?\s*$/.test(antes) || /\bmodelo?\s*$/.test(antes)) continue;
    if (/^(19|20)\d{2}$/.test(m[1]!)) continue;
    if (m.index === 0) continue; // «3W Alfombrilla…»: al principio del título es una marca, no una potencia
    const unidad = m[2] === '"' || m[2] === "″" || m[2] === "”" ? "pulgadas" : m[2] === "l" ? "L" : m[2]!;
    const texto = `${m[1]} ${unidad}`;
    if (!medidas.includes(texto)) medidas.push(texto);
    if (medidas.length >= 4) break;
  }
  if (medidas.length > 0) salida.push(`Medidas o potencia que cita: ${lista(medidas)}.`);

  const materiales = coincidencias(t, MATERIALES, 3);
  if (materiales.length > 0) salida.push(`Materiales que nombra: ${lista(materiales)}.`);
  const caracteristicas = coincidencias(t, CARACTERISTICAS, 4);
  if (caracteristicas.length > 0) salida.push(`Características que menciona: ${lista(caracteristicas)}.`);
  const colores = coincidencias(t, COLORES, 2);
  if (colores.length > 0) salida.push(`Color citado: ${lista(colores)}.`);
  return salida;
}

// ───────────────────── contexto del catálogo ─────────────────────

export interface Estadistica {
  n: number;
  minimo: number;
  mediana: number;
  maximo: number;
  /** Precios finales ordenados de menor a mayor. */
  precios: number[];
}

export interface ContextoFichas {
  porCategoria(categoria: IdCategoria): Estadistica | null;
  porCategoriaTienda(categoria: IdCategoria, tienda: IdTienda): Estadistica | null;
  porCategoriaVersion(categoria: IdCategoria, version: IdVersion): Estadistica | null;
  /** Tiendas con productos de la categoría, con su precio final mínimo y nº de productos. */
  tiendasDeCategoria(categoria: IdCategoria): { tienda: IdTienda; n: number; minimo: number }[];
}

function estadistica(precios: number[]): Estadistica | null {
  if (precios.length === 0) return null;
  const p = [...precios].sort((a, b) => a - b);
  const m = Math.floor(p.length / 2);
  const mediana = p.length % 2 ? p[m]! : Math.round((p[m - 1]! + p[m]!) / 2);
  return { n: p.length, minimo: p[0]!, mediana, maximo: p[p.length - 1]!, precios: p };
}

/** Estadísticas del catálogo (se calculan una vez por build). */
export function crearContexto(entradas: EntradaFicha[]): ContextoFichas {
  const cat = new Map<string, number[]>();
  const catTienda = new Map<string, number[]>();
  const catVersion = new Map<string, number[]>();
  const push = (m: Map<string, number[]>, k: string, v: number) => {
    const a = m.get(k);
    if (a) a.push(v);
    else m.set(k, [v]);
  };
  for (const e of entradas) {
    const f = precioFinal(e.precioTienda, e.tienda);
    push(cat, e.categoria, f);
    push(catTienda, `${e.categoria}|${e.tienda}`, f);
    const versiones = versionesDe(e.modelos);
    if (versiones.length < VERSIONES.length) for (const v of versiones) push(catVersion, `${e.categoria}|${v}`, f);
  }
  const cache = new Map<string, Estadistica | null>();
  const dame = (m: Map<string, number[]>, k: string, pref: string) => {
    const clave = `${pref}#${k}`;
    if (!cache.has(clave)) cache.set(clave, estadistica(m.get(k) ?? []));
    return cache.get(clave)!;
  };
  return {
    porCategoria: (c) => dame(cat, c, "c"),
    porCategoriaTienda: (c, t) => dame(catTienda, `${c}|${t}`, "t"),
    porCategoriaVersion: (c, v) => dame(catVersion, `${c}|${v}`, "v"),
    tiendasDeCategoria: (c) =>
      (Object.keys(TIENDAS) as IdTienda[])
        .map((t) => ({ tienda: t, e: dame(catTienda, `${c}|${t}`, "t") }))
        .filter((x) => x.e)
        .map((x) => ({ tienda: x.tienda, n: x.e!.n, minimo: x.e!.minimo })),
  };
}

// ───────────────────── consejos de compra por categoría ─────────────────────
// Comprobaciones genéricas (qué mirar antes de comprar), no afirmaciones sobre un producto concreto.

const CONSEJOS: Record<IdCategoria, string[]> = {
  alfombrillas: [
    "Las alfombrillas se cortan a medida de cada modelo: lo primero es que el modelo y los años del anuncio coincidan con tu coche. Mira también qué piezas incluye (delanteras, traseras, maletero).",
    "Si es un juego de alfombrillas, comprueba que sea para tu modelo y tus años y qué piezas trae. Si dudas entre dos referencias, pregunta a la tienda por el encaje en tu versión.",
    "En alfombrillas, el encaje depende del modelo y del año. Compara las piezas incluidas con las que necesitas y confirma en la ficha de la tienda que tu coche aparece en la lista.",
  ],
  maletero: [
    "Para el maletero, mira si el producto es para el piso alto o el bajo del maletero (en muchos eléctricos hay doble fondo) y que el anuncio nombre tu modelo y tus años.",
    "Antes de comprar una bandeja o un organizador de maletero, compara sus medidas con el hueco de tu coche y comprueba si es rígido o plegable. Así sabrás si te deja espacio para los cables de carga.",
    "En el maletero conviene pensar qué vas a llevar: cables de carga, compra o equipaje. Revisa las medidas, el material y si la tienda indica tu modelo de forma expresa.",
  ],
  consola: [
    "Los organizadores de consola se fabrican para un hueco concreto. Confirma el modelo y los años de tu coche y fíjate en si van debajo de la consola, en el reposabrazos o junto al cargador inalámbrico.",
    "Antes de comprar un organizador, mira en qué hueco va y si el anuncio lo indica para tu modelo. Si te importa el espacio, compara las medidas de la ficha con las de tu coche.",
    "Para la consola, lo útil es saber en qué zona encaja y qué versión admite. Algunos modelos cambian la consola entre años: revísalo en la ficha antes de pagar.",
  ],
  pantalla: [
    "Un protector de pantalla solo sirve si coincide con la pantalla de tu coche. Mira las pulgadas, el modelo y los años que indica la tienda, y si el acabado es mate o transparente.",
    "Antes de colocar un protector, limpia bien la pantalla y comprueba que el tamaño sea el de tu coche: hay modelos con pantallas distintas según el acabado. Revisa también si trae utensilios de colocación.",
    "Para pantallas, fíjate en tres cosas: el tamaño exacto, si es la pantalla central o la del cuadro, y el acabado. Si falta alguno de esos datos, consúltalo con la tienda.",
  ],
  carga: [
    "En cables y cargadores importan el conector, la potencia y las fases. En Europa los eléctricos cargan en corriente alterna con conector Tipo 2: comprueba que el anuncio lo indique y los kW o amperios que admite.",
    "Si es un cable o un cargador portátil, revisa la potencia en kW, si es monofásico o trifásico y la longitud del cable. Tu coche cargará como mucho a lo que admita su cargador de a bordo.",
    "Si vas a cargar en un enchufe de casa, mira que el cargador permita bajar los amperios y que el enchufe y la instalación estén en buen estado. Ante cualquier duda, consulta a un electricista.",
  ],
  "cargadores-usb": [
    "En cargadores de mechero, fíjate en la potencia total y en cuántos puertos USB-C trae. Si cargas dos aparatos a la vez, la potencia se reparte entre ellos.",
    "Antes de comprar un cargador USB para el coche, comprueba la potencia por puerto y si el cable va incluido. Para móviles recientes, busca carga rápida de al menos 20 W por USB-C.",
    "Mira si el cargador encaja en la toma de 12 V de tu coche (algunos están en huecos estrechos) y cuántos aparatos podrás cargar a la vez.",
  ],
  soportes: [
    "Con un soporte de móvil, lo importante es dónde se fija: rejilla, salpicadero, pantalla o MagSafe. Comprueba que el sistema encaje en tu coche y que admita el tamaño de tu móvil.",
    "Antes de elegir un soporte, mira si tu coche tiene rejillas donde agarrarlo o si necesitas uno de ventosa o adhesivo. En muchos eléctricos las salidas de aire son finas y no sirven todos.",
    "Un soporte debe sujetar bien sin tapar la pantalla ni los mandos. Revisa el tipo de fijación, el peso que admite y si es magnético.",
  ],
  camaras: [
    "En una cámara para coche, mira la resolución, si graba delante y detrás, y si tiene modo aparcamiento. Comprueba también cómo se alimenta: por mechero o con un kit a la caja de fusibles.",
    "Antes de comprar una dashcam, revisa si incluye tarjeta de memoria y qué tamaño admite. Si quieres grabar con el coche aparcado, necesitarás alimentación continua.",
    "Fíjate en el ángulo de visión, la calidad de noche y la app para descargar los vídeos. Colócala de forma que no tape la vista al conducir.",
  ],
  infladores: [
    "En un inflador portátil, mira si va con batería o con el mechero, la presión máxima y si para solo al llegar a la presión que eliges.",
    "Antes de comprar un inflador, revisa qué boquillas trae (coche, bici, balones) y el tiempo que tarda en inflar una rueda. Uno con batería es más cómodo, pero hay que tenerlo cargado.",
    "Comprueba que el inflador indique la presión en bar o PSI y que tenga pantalla con parada automática. Muchos eléctricos no traen rueda de repuesto, así que es un buen complemento.",
  ],
  aspiradores: [
    "En un aspirador de coche, mira la potencia de succión, la autonomía de la batería y los accesorios que incluye para rincones y asientos.",
    "Antes de comprar un aspirador sin cable, revisa cuánto dura la batería y cómo se carga (USB-C es lo más práctico). Un depósito lavable ahorra filtros.",
    "Fíjate en el peso, el ruido y los cepillos incluidos. Para un repaso rápido basta uno pequeño; para limpiar a fondo, busca más succión.",
  ],
  parasoles: [
    "Un parasol debe cubrir bien el parabrisas: compara sus medidas con las de tu coche. Los de paraguas son rápidos de poner; los plegables, más resistentes.",
    "Antes de comprar un parasol, mira el tamaño, si choca con el espejo o la cámara del parabrisas y cómo se guarda cuando no lo usas.",
    "Fíjate en las medidas y el material reflectante. Si tu coche tiene sensores o cámara en el parabrisas, busca un modelo con hueco para el espejo.",
  ],
  emergencia: [
    "La baliza V16 debe estar homologada y ser conectada a la DGT 3.0 para cumplir la norma. Comprueba que el anuncio lo indique y qué tipo de pila o batería usa.",
    "Antes de comprar una baliza V16, revisa que sea de las conectadas (con geolocalización) y cuántos años de conexión incluye. Desde 2026 es la que vale en España.",
    "Mira la homologación, la conexión incluida y cómo se guarda en el coche. Ten en cuenta dónde la vas a llevar para tenerla a mano.",
  ],
  otros: [
    "Antes de comprar, comprueba en la ficha de la tienda que tu modelo y tus años estén en la lista y qué incluye el producto.",
    "Confirma con la ficha de la tienda la compatibilidad con tu coche y qué trae el pedido antes de pagar.",
    "Revisa en la tienda la compatibilidad con tu modelo y el contenido del paquete antes de pagar.",
  ],
  "neveras": ["En una nevera para el coche, distingue la de compresor (enfría de verdad) de la termoeléctrica (baja unos grados respecto al ambiente). Mira los litros, si va a 12 V y si tiene protección de batería."],
  "fundas": ["Las fundas universales deben dejar libres los airbags laterales del asiento: busca que el anuncio lo indique. Compara también si son para delanteros, traseros o el juego completo."],
  "mascotas": ["Para viajar con perro, una funda tipo hamaca protege el asiento trasero y evita que pase adelante. Mira que sea impermeable, que tenga aberturas para los cinturones y que no tape los anclajes."],
  "asiento": ["Un organizador de respaldo ordena la parte de atrás. Comprueba cómo se sujeta al reposacabezas y si tiene soporte para tablet o bolsillos aislantes."],
  "accesorios-carga": ["Una bolsa o un soporte para el cable de carga evita llevarlo suelto por el maletero. Mira que quepa tu cable (los de 5 m y 22 kW abultan) y que el adaptador, si lo compras, esté certificado."],
  "arrancadores": ["Los eléctricos también tienen batería de 12 V y puede descargarse. Un arrancador portátil sirve para despertarla: mira los amperios de pico y que tenga protección contra inversión de polaridad."],
  "limpieza": ["Para limpiar el interior, microfibras y productos que no dejen brillo en pantallas. En la carrocería, champú de pH neutro y nada de cepillos duros en la pintura."],
  "invierno": ["Una funda antihielo ahorra rascar el parabrisas, aunque muchos eléctricos pueden preclimatizar desde la app. Mira que cubra todo el cristal y que se sujete bien a las puertas o con imanes."],
  "seguridad": ["Un martillo rompecristales con cortacinturones debe ir a mano del conductor, no en la guantera. Mira cómo se fija y que el cortacinturones esté protegido."],
  "luces": ["Las luces LED de interior se alimentan por USB o 12 V. Evita las que deslumbran al conducir y que obligan a pasar cables por zonas de airbags."],
  "llaves": ["Las fundas de llave van a medida del mando de cada marca: compara la forma y los botones con tu llave y mira si es de silicona, TPU o piel, y si trae llavero."],
};

// ───────────────────── generador ─────────────────────

function compatibilidad(e: EntradaFicha) {
  const etiquetas = etiquetasDe(e.modelos);
  const universal = etiquetas.length === 1 && etiquetas[0]!.id === "universal";
  const textoTienda = recortar(e.modelos.trim(), 110);
  const etiq = lista(etiquetas.slice(0, 3).map((x) => x.texto)) + (etiquetas.length > 3 ? " y otras versiones" : "");
  // Universal: se reutiliza la frase de la tienda sin su «Pensado para…» inicial, para que «vende para …» quede natural.
  const frase = universal ? (textoTienda ? minuscula1(textoTienda).replace(/^(?:pensado |valido |válido |ideal )?para /, "") : "cualquier coche") : etiq;
  return { etiquetas, universal, textoTienda, frase };
}

function filaPrecio(e: EntradaFicha) {
  const t = TIENDAS[e.tienda];
  const final = precioFinal(e.precioTienda, e.tienda);
  return { t, final, ahorro: e.precioTienda - final, pct: Math.round(t.descuento * 100) };
}

function fechaLarga(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

function rango(precios: number[], valor: number): { puesto: number; tramo: "tercio más barato" | "tramo medio" | "tercio más caro" } {
  const puesto = precios.filter((p) => p < valor).length + 1;
  const n = precios.length;
  const q = (puesto - 1) / Math.max(1, n - 1);
  return { puesto, tramo: q < 1 / 3 ? "tercio más barato" : q < 2 / 3 ? "tramo medio" : "tercio más caro" };
}

function versionDeReferencia(e: EntradaFicha, v: IdVersion[]): IdVersion | null {
  if (v.length >= VERSIONES.length) return null;
  const candidatas = v;
  if (candidatas.length === 0) return v[0] ?? null;
  return elegir(candidatas, `${e.id}:ref`);
}

/** Genera el texto de una ficha. No lanza: los datos opcionales que falten simplemente omiten su bloque. */
export function generarTextoFicha(e: EntradaFicha, ctx: ContextoFichas, extras: ExtrasFicha = {}): TextoFicha {
  const { t, final, ahorro, pct } = filaPrecio(e);
  const nombreCat = nombreCategoria(e.categoria);
  const T = tituloCorto(e.titulo);
  const c = compatibilidad(e);
  const k = (slot: string) => `${e.id}:${slot}`;
  const precioTxt = `${e.desde ? "desde " : ""}${formatoEuros(final)}`;

  // 1 · Resumen
  const cod = t.codigo
    ? ` (con el código ${t.codigo} de ${pct} % ya aplicado; en la tienda figura a ${formatoEuros(e.precioTienda)})`
    : ` (precio de ${t.nombre}, sin código)`;
  const fecha = fechaLarga(e.fecha);
  const resumen = elegir(
    [
      `${T} es un producto de la categoría «${nombreCat}» que ${t.nombre} vende para ${c.frase}. Su precio final es ${precioTxt}${cod} y lo revisamos por última vez el ${fecha}.`,
      `Ficha de ${T}, de ${t.nombre}: pertenece a «${nombreCat}» y la tienda lo presenta para ${c.frase}. Cuesta ${precioTxt}${cod}; el precio es del ${fecha}.`,
      `En ${t.nombre} figura ${T} dentro de «${nombreCat}», con la compatibilidad que declara la tienda: ${c.frase}. El precio final que calculamos es ${precioTxt}${cod}, con revisión del ${fecha}.`,
    ],
    k("resumen"),
  );
  const parrafosResumen = [resumen];
  if (e.desde) parrafosResumen.push("Es un precio «desde»: cambia según la variante o la configuración que elijas en la tienda.");

  // 2 · Puntos del título
  const puntos = datosDelTitulo(e.titulo);

  // 3 · Compatibilidad
  const aMedida = ["alfombrillas", "pantalla", "maletero", "consola"].includes(e.categoria);
  const notaCompat = c.universal
    ? "Al no nombrar un modelo concreto, la tienda lo plantea como universal; aun así, comprueba que el conector o el encaje sirva para tu coche."
    : aMedida
      ? elegir(
          ["Los accesorios a medida cambian entre generaciones: confirma el año y la versión de tu coche antes de pagar.", "Como es una pieza a medida, verifica año y versión en la tienda antes de comprarla."],
          k("compat"),
        )
      : elegir(["Confirma igualmente el modelo y el año de tu coche antes de pagar.", "Antes de comprar, comprueba en la tienda que tu año y versión estén incluidos."], k("compat"));
  const compat = !c.textoTienda
    ? `${t.nombre} no detalla para qué modelos es este producto. ${notaCompat}`
    : c.universal
    ? `${t.nombre} lo describe así: «${c.textoTienda}». ${notaCompat}`
    : `${t.nombre} indica esta compatibilidad: «${c.textoTienda}». En Chollo Voltio lo clasificamos para ${c.frase}. ${notaCompat}`;

  // 4 · Precio frente al catálogo
  const frasesPrecio: string[] = [];
  const global = ctx.porCategoria(e.categoria);
  if (global && global.n >= 5) {
    const r = rango(global.precios, final);
    const dif = Math.round((final / global.mediana - 1) * 100);
    const relativo =
      Math.abs(dif) < 3
        ? `prácticamente igual que la mediana (${formatoEuros(global.mediana)})`
        : dif >= 100
          ? `unas ${(final / global.mediana).toFixed(1).replace(".", ",")} veces la mediana (${formatoEuros(global.mediana)})`
          : `un ${Math.abs(dif)} % ${dif > 0 ? "por encima" : "por debajo"} de la mediana (${formatoEuros(global.mediana)})`;
    frasesPrecio.push(
      elegir(
        [
          `De los ${global.n} productos de la categoría «${nombreCat}» que tenemos, este ocupa el puesto ${r.puesto} por precio final (de menor a mayor); el más barato cuesta ${formatoEuros(global.minimo)} y el más caro ${formatoEuros(global.maximo)}.`,
          `Para situar el precio: en «${nombreCat}» hay ${global.n} productos entre ${formatoEuros(global.minimo)} y ${formatoEuros(global.maximo)}, y este queda en el ${r.tramo} de esa lista, ${relativo}.`,
          `Dentro de «${nombreCat}» (${global.n} productos), su precio final está ${relativo}; por precio ocupa el puesto ${r.puesto} de ${global.n}, en el ${r.tramo}.`,
        ],
        k("precio"),
      ),
    );
    const ref = versionDeReferencia(e, versionesDe(e.modelos));
    const sv = ref ? ctx.porCategoriaVersion(e.categoria, ref) : null;
    if (ref && sv && sv.n >= 5) {
      const rv = rango(sv.precios, final);
      frasesPrecio.push(`Entre los ${sv.n} de esta categoría compatibles con ${nombreVersion(ref)}, es el número ${rv.puesto} por precio y la mediana está en ${formatoEuros(sv.mediana)}.`);
    }
    const st = ctx.porCategoriaTienda(e.categoria, e.tienda);
    if (st && st.n >= 2) {
      frasesPrecio.push(`En ${t.nombre} hay ${st.n} productos de esta categoría, desde ${formatoEuros(st.minimo)} hasta ${formatoEuros(st.maximo)}.`);
    }
    const otras = ctx
      .tiendasDeCategoria(e.categoria)
      .filter((x) => x.tienda !== e.tienda && x.n >= 2)
      .sort((a, b) => a.minimo - b.minimo)
      .slice(0, 2);
    if (otras.length > 0) {
      frasesPrecio.push(`En otras tiendas del catálogo: ${otras.map((x) => `${TIENDAS[x.tienda].nombre} (${x.n} productos, desde ${formatoEuros(x.minimo)})`).join(" y ")}.`);
    }
    frasesPrecio.push("Son productos distintos, así que sirve como referencia de rango y no como comparación de calidad.");
  } else {
    frasesPrecio.push(`El precio final de este producto es ${formatoEuros(final)}. Hay pocos productos de esta categoría en el catálogo, así que no hacemos comparativa de rango.`);
  }

  // 5 · Antes de comprar
  const consejo = elegir(CONSEJOS[e.categoria] ?? CONSEJOS.otros, k("consejo"));

  // 6 · Cómo comprar
  const comision = "Si compras desde el botón de la ficha, Chollo Voltio puede recibir una comisión sin coste extra para ti.";
  let comprar: string;
  if (t.codigo) {
    comprar = elegir(
      [
        `El precio de esta ficha ya descuenta el ${pct} % del código ${t.codigo}: ${formatoEuros(ahorro)} menos que los ${formatoEuros(e.precioTienda)} de la tienda. Pulsa «Ir al chollo», añade el producto al carrito de ${t.nombre} y, si no ves el descuento reflejado, escribe ${t.codigo} en el campo de código antes de pagar. ${comision}`,
        `Con el código ${t.codigo} (${pct} %) pagarías ${formatoEuros(final)} en lugar de ${formatoEuros(e.precioTienda)}, un ahorro de ${formatoEuros(ahorro)}. Entra en ${t.nombre} desde el botón de la ficha y, si el descuento no aparece solo, introduce el código al pagar. ${comision}`,
        `${t.nombre} aplica el ${pct} % con el código ${t.codigo}, así que de ${formatoEuros(e.precioTienda)} se queda en ${formatoEuros(final)}. Abre la tienda con el botón de la ficha y comprueba en el resumen del pedido que el descuento se ha restado. ${comision}`,
      ],
      k("comprar"),
    );
  } else {
    comprar = elegir(
      [
        `Esta ficha enlaza con Amazon.es y el precio (${formatoEuros(final)} el ${fecha}) es el de Amazon, sin código de Chollo Voltio. El envío, la entrega y las devoluciones son los que indique Amazon al hacer el pedido. ${comision}`,
        `En Amazon.es el precio no lleva código: ${formatoEuros(final)} según la última revisión, del ${fecha}. Antes de confirmar el pedido, comprueba en Amazon el plazo de entrega y las condiciones de devolución. ${comision}`,
      ],
      k("comprar"),
    );
  }

  // 7 · Opcionales
  const opcionales: SeccionTexto[] = [];
  if (extras.opinion && extras.opinion.trim().length > 20) {
    opcionales.push({
      id: "opiniones",
      titulo: "Lo que cuentan los compradores",
      parrafos: [`Resumen de opiniones publicadas por compradores en Amazon.es, no una valoración de Chollo Voltio: ${extras.opinion.trim()}`],
      puntos: [],
    });
  }
  if (extras.historial && extras.historial.anterior > 0 && extras.historial.anterior !== e.precioTienda) {
    const h = extras.historial;
    const baja = h.anterior > e.precioTienda;
    opcionales.push({
      id: "historial",
      titulo: "Cambio de precio registrado",
      parrafos: [`El ${fechaLarga(h.fechaCambio)} registramos que el precio en la tienda ${baja ? "bajó" : "subió"} de ${formatoEuros(h.anterior)} a ${formatoEuros(e.precioTienda)} (sin código)${baja ? `, un ${porcentajeAhorro(e.precioTienda, h.anterior)} % menos` : ""}.`],
      puntos: [],
    });
  }

  // Ensamblado por prioridad: si se pasa de longitud se quitan los bloques menos importantes.
  type Candidato = { prioridad: number; seccion: SeccionTexto };
  const candidatos: Candidato[] = [
    { prioridad: 100, seccion: { id: "resumen", titulo: "Resumen", parrafos: parrafosResumen, puntos: [] } },
    { prioridad: 90, seccion: { id: "compra", titulo: t.codigo ? "Cómo comprar con el descuento" : "Cómo comprar", parrafos: [comprar], puntos: [] } },
    { prioridad: 80, seccion: { id: "compatibilidad", titulo: "Compatibilidad", parrafos: [compat], puntos: [] } },
    { prioridad: 70, seccion: { id: "precio", titulo: "Cómo se compara el precio", parrafos: [frasesPrecio.join(" ")], puntos: [] } },
    { prioridad: 60, seccion: { id: "consejo", titulo: "Antes de comprar", parrafos: [consejo], puntos: [] } },
    ...(puntos.length > 0 ? [{ prioridad: 65, seccion: { id: "titulo", titulo: "Lo que indica el título de la tienda", parrafos: [], puntos } }] : []),
    ...opcionales.map((s, i) => ({ prioridad: 75 - i, seccion: s })),
  ];
  const total = (cs: Candidato[]) => cs.reduce((n, x) => n + x.seccion.parrafos.concat(x.seccion.puntos).reduce((m, p) => m + contarPalabras(p), 0), 0);
  let elegidos = candidatos;
  // Primero se acorta el bloque de precio (frases extra), luego se quitan bloques enteros.
  while (total(elegidos) > MAX_PALABRAS) {
    const precio = elegidos.find((x) => x.seccion.id === "precio")!;
    const frases = precio.seccion.parrafos[0]!.split(/(?<=\.)\s+/);
    if (frases.length > 2) {
      frases.splice(frases.length - 2, 1);
      precio.seccion.parrafos = [frases.join(" ")];
      continue;
    }
    const quitable = [...elegidos].filter((x) => x.prioridad < 90).sort((a, b) => a.prioridad - b.prioridad)[0];
    if (!quitable) break;
    elegidos = elegidos.filter((x) => x !== quitable);
  }
  // Orden de lectura: el de prioridad salvo que «título» y «consejo» se mueven según la ficha (variación estructural).
  const orden = hash32(k("orden")) % 2 === 0 ? ["resumen", "titulo", "compatibilidad", "precio", "opiniones", "historial", "compra", "consejo"] : ["resumen", "compatibilidad", "titulo", "consejo", "precio", "opiniones", "historial", "compra"];
  const secciones = orden.map((id) => elegidos.find((x) => x.seccion.id === id)?.seccion).filter((s): s is SeccionTexto => Boolean(s));

  // FAQ
  const sujeto = c.universal ? "cualquier coche" : (c.etiquetas[0]?.texto ?? "mi coche");
  const faq: PreguntaFrecuente[] = [
    {
      pregunta: c.universal ? `¿Vale para cualquier coche este producto de ${t.nombre}?` : `¿Sirve para el ${sujeto}?`,
      respuesta: !c.textoTienda
        ? `${t.nombre} no detalla para qué modelos es este producto, así que confirma con la tienda el año y la versión de tu coche antes de pagar.`
        : c.universal
        ? `${t.nombre} lo describe como «${c.textoTienda}». Comprueba que el conector o el encaje coincida con tu coche y consulta la ficha de la tienda antes de pagar.`
        : `Según la ficha de ${t.nombre}, el producto figura para «${c.textoTienda}». Chollo Voltio lo clasifica como compatible con ${c.frase}, pero conviene confirmar el año exacto y la versión de tu coche en la tienda.`,
    },
    {
      pregunta: `¿Cuánto cuesta ${recortar(T, 60)}${t.codigo ? " con el descuento" : ""}?`,
      respuesta: t.codigo
        ? `${e.desde ? "Desde " : ""}${formatoEuros(final)} con el código ${t.codigo} (${pct} %), frente a ${formatoEuros(e.precioTienda)} sin código. Precio revisado el ${fecha}; puede variar.`
        : `${e.desde ? "Desde " : ""}${formatoEuros(final)} en ${t.nombre}, sin código de descuento. Precio revisado el ${fecha}; puede variar.`,
    },
    e.tienda === "amazon"
        ? { pregunta: "¿Cómo se compra y qué condiciones de envío tiene?", respuesta: "Se compra en Amazon.es desde el botón de la ficha. El envío, la entrega y las devoluciones son los que indique Amazon en el pedido; Chollo Voltio solo enlaza." }
        : { pregunta: `¿Cómo se usa el código ${t.codigo} en ${t.nombre}?`, respuesta: `Entra en la tienda desde el botón de la ficha, añade el producto al carrito y, si el descuento del ${pct} % no se aplica solo, escribe ${t.codigo} en el campo de código antes de pagar.` },
  ];

  const palabras = total(secciones.map((s) => ({ prioridad: 0, seccion: s })));
  return { resumen: parrafosResumen[0]!, secciones, faq, palabras };
}

// ───────────────────── validación y similitud ─────────────────────

/** Texto plano de todo lo que se ve (cuerpo + FAQ). */
export function textoPlano(t: TextoFicha): string {
  return [...t.secciones.flatMap((s) => [...s.parrafos, ...s.puntos]), ...t.faq.flatMap((f) => [f.pregunta, f.respuesta])].join(" ");
}

/** Problemas que impiden indexar la ficha: texto vacío, valores rotos, HTML, longitud fuera de rango, FAQ incompletas. */
export function validarTextoFicha(t: TextoFicha): string[] {
  const p: string[] = [];
  const plano = textoPlano(t);
  if (t.palabras < MIN_PALABRAS) p.push(`pocas palabras (${t.palabras})`);
  if (t.palabras > MAX_PALABRAS) p.push(`demasiadas palabras (${t.palabras})`);
  if (/undefined|NaN|\bnull\b|\[object|Infinity/.test(plano)) p.push("valor roto (undefined/NaN/null)");
  if (/[<>]|&[a-z]+;|\{|\}/.test(plano)) p.push("HTML o llaves en el texto");
  if (/ {2,}| ,| \.|\.\.|\(\s|\s\)|«\s*»|«»/.test(plano)) p.push("puntuación o espacios rotos");
  for (const s of t.secciones) {
    if (s.parrafos.length === 0 && s.puntos.length === 0) p.push(`sección vacía: ${s.id}`);
    for (const x of [...s.parrafos, ...s.puntos]) if (!x.trim()) p.push(`párrafo vacío en ${s.id}`);
  }
  if (t.faq.length < 2 || t.faq.length > 3) p.push(`FAQ: ${t.faq.length} preguntas`);
  for (const f of t.faq) if (!f.pregunta.trim() || !f.respuesta.trim()) p.push("FAQ vacía");
  return p;
}

/** Conjunto de «shingles» (secuencias de `k` palabras) como números, para medir similitud. */
export function shingles(texto: string, k = 5): Set<number> {
  const palabras = sinAcentos(texto)
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  const s = new Set<number>();
  for (let i = 0; i + k <= palabras.length; i++) s.add(hash32(palabras.slice(i, i + k).join(" ")));
  return s;
}

export function jaccard(a: Set<number>, b: Set<number>): number {
  if (a.size === 0 && b.size === 0) return 1;
  const [pequeño, grande] = a.size <= b.size ? [a, b] : [b, a];
  let comunes = 0;
  for (const x of pequeño) if (grande.has(x)) comunes++;
  return comunes / (a.size + b.size - comunes);
}

/** Umbral por encima del cual dos fichas se consideran contenido duplicado. */
export const UMBRAL_DUPLICADO = 0.8;

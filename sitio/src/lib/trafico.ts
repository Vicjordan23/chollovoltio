/** Cálculos del panel de tráfico a partir de las filas de `clics_ir` (visitas y clics). Funciones puras. */
import { diaMadrid, esCesta, leerMarca, MARCA_CESTA, sumarDias } from "@/lib/panel";
import { esRevisionDeMeta, rafagas, TIENDA_ROBOT } from "@/lib/robots";

export interface Fila {
  creado: string;
  slug: string;
  tienda: string | null;
  titulo: string | null;
}

/** Mismo valor que TIENDA_MODELO de lib/clics (aquí repetido: este archivo es de funciones puras). */
const FILTRO_MODELO = "_modelo";

const NOMBRES: [RegExp, string][] = [
  [/google/, "Google"],
  [/bing|duckduckgo|ecosia|yahoo/, "Otros buscadores"],
  [/t\.me|telegram/, "Telegram"],
  [/facebook|^fb$/, "Facebook"],
  [/instagram|^ig$/, "Instagram"],
  [/tiktok/, "TikTok"],
  [/youtube|youtu\.be/, "YouTube"],
  [/pinterest|pin\.it/, "Pinterest"],
  [/chatgpt|openai|perplexity|claude|gemini|copilot/, "Asistentes de IA"],
  [/^directo$/, "Directo o sin dato"],
];

export const nombreOrigen = (o: string) => NOMBRES.find(([r]) => r.test(o))?.[1] ?? o;

/** Título de una visita de entrada: `entrada:<origen>[_<campaña>][|<m|o>|<país>]`. */
export function leerEntrada(titulo: string) {
  const [cabeza = "", aparato = "", pais = ""] = titulo.split("|");
  const bruto = cabeza.split(":")[1] ?? "";
  const corte = bruto.indexOf("_");
  return {
    origen: corte < 0 ? bruto : bruto.slice(0, corte),
    campana: corte < 0 ? "" : bruto.slice(corte + 1),
    aparato,
    pais,
  };
}

const SECCIONES: [RegExp, string][] = [
  [/^\/$/, "Portada"],
  [/^\/comparativas/, "Categorías"],
  [/^\/guias/, "Guías"],
  [/^\/chollo\/|^\/c\//, "Fichas de producto"],
  [/^\/buscar/, "Buscador"],
  [/^\/(modelo|categoria|tienda)\//, "Listados"],
];
export const seccionDe = (slug: string) => SECCIONES.find(([r]) => r.test(slug))?.[1] ?? "Otras";

/** Pulsaciones en los botones del canal (/telegram/<sitio>): no son páginas vistas. */
const A_TELEGRAM = "/telegram/";

export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const APARATOS: Record<string, string> = { m: "Móvil", o: "Ordenador" };

type Cuenta = { nombre: string; n: number }[];

const ordenar = (m: Map<string, number>, max = 15): Cuenta => [...m].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n).slice(0, max);
const sumar = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

const horaMadrid = (iso: string) => Number(new Date(iso).toLocaleString("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Madrid" }));

/** Separa lo que no es de personas: redes de servidores, revisiones de Meta y clics en ráfaga. */
function limpias(filas: Fila[], tiendaVisita: string) {
  const enRafaga = rafagas(filas.filter((f) => f.tienda !== tiendaVisita && f.tienda !== TIENDA_ROBOT && f.tienda !== FILTRO_MODELO));
  const buenas = filas.filter((f) => f.tienda !== TIENDA_ROBOT && !esRevisionDeMeta(f) && !enRafaga.has(f));
  return { buenas, robots: filas.length - buenas.length - enRafaga.size, rafaga: enRafaga.size };
}

/** Totales de un tramo: sirve para comparar con el periodo anterior. */
export function totales(filas: Fila[], tiendaVisita: string) {
  const t = { paginas: 0, entradas: 0, clics: 0, cestas: 0 };
  for (const f of limpias(filas, tiendaVisita).buenas) {
    if (f.tienda === tiendaVisita) {
      if (f.slug.startsWith("/buscar/") || f.slug.startsWith(A_TELEGRAM)) continue;
      t.paginas++;
      if (f.titulo?.startsWith("entrada")) t.entradas++;
    } else if (f.tienda !== FILTRO_MODELO) {
      t.clics++;
      if (esCesta(f)) t.cestas++;
    }
  }
  return t;
}

export function resumirTrafico(filas: Fila[], fechaDesde: string, fechaHasta: string, tiendaVisita: string) {
  const dias = new Map<string, { paginas: number; entradas: number; clics: number }>();
  for (let d = fechaDesde, n = 0; d <= fechaHasta && n < 400; d = sumarDias(d, 1), n++) dias.set(d, { paginas: 0, entradas: 0, clics: 0 });
  const mapa = () => new Map<string, number>();
  const m = {
    origenes: mapa(), campanas: mapa(), paginas: mapa(), entradas: mapa(), busquedas: mapa(), productos: mapa(), tiendas: mapa(),
    categorias: mapa(), guias: mapa(), secciones: mapa(), aparatos: mapa(), paises: mapa(), telegram: mapa(), modelos: mapa(),
  };
  const porOrigen = new Map<string, Map<string, number>>();
  const horas = Array.from({ length: 24 }, () => 0);
  const semana = Array.from({ length: 7 }, () => 0);
  const horasClics = Array.from({ length: 24 }, () => 0);
  const { buenas, robots, rafaga } = limpias(filas, tiendaVisita);
  const detalle = new Map<string, { movil: number; origenes: Map<string, number>; entradas: Map<string, number>; paginas: number; clics: number }>();
  const dePais = (p: string) => {
    if (!detalle.has(p)) detalle.set(p, { movil: 0, origenes: mapa(), entradas: mapa(), paginas: 0, clics: 0 });
    return detalle.get(p)!;
  };
  for (const f of buenas) {
    const diaTexto = diaMadrid(Date.parse(f.creado));
    const dia = dias.get(diaTexto);
    if (f.tienda === tiendaVisita) {
      if (f.slug.startsWith("/buscar/")) {
        try {
          sumar(m.busquedas, decodeURIComponent(f.slug.slice(8)));
        } catch {
          /* texto mal codificado: se ignora */
        }
        continue;
      }
      if (f.slug.startsWith(A_TELEGRAM)) {
        sumar(m.campanas, `Clics hacia Telegram · ${f.slug.slice(A_TELEGRAM.length)}`);
        continue;
      }
      if (dia) dia.paginas++;
      sumar(m.paginas, f.slug);
      sumar(m.secciones, seccionDe(f.slug));
      if (f.slug.startsWith("/comparativas/")) sumar(m.categorias, f.slug.slice(14));
      if (f.slug.startsWith("/guias/")) sumar(m.guias, f.slug.slice(7));
      horas[horaMadrid(f.creado)]!++;
      semana[(new Date(`${diaTexto}T12:00:00Z`).getUTCDay() + 6) % 7]!++;
      if (f.titulo?.startsWith("entrada")) {
        if (dia) dia.entradas++;
        sumar(m.entradas, f.slug);
        const e = leerEntrada(f.titulo);
        if (e.origen) {
          const nombre = nombreOrigen(e.origen);
          sumar(m.origenes, nombre);
          if (!porOrigen.has(nombre)) porOrigen.set(nombre, mapa());
          sumar(porOrigen.get(nombre)!, f.slug);
          if (e.campana) sumar(m.campanas, `${nombre} · ${e.campana === "pie" ? "enlace al final del mensaje" : e.campana}`);
          if (nombre === "Telegram") sumar(m.telegram, e.campana === "pie" ? "enlace al final del mensaje" : e.campana || "sin canal");
        }
        if (APARATOS[e.aparato]) sumar(m.aparatos, APARATOS[e.aparato]!);
        if (e.pais) {
          sumar(m.paises, e.pais);
          const d = dePais(e.pais);
          if (e.aparato === "m") d.movil++;
          if (e.origen) sumar(d.origenes, nombreOrigen(e.origen));
          sumar(d.entradas, f.slug);
          d.paginas++;
        }
      } else if (f.titulo?.startsWith("pagina|")) {
        const pais = f.titulo.split("|")[2];
        if (pais) dePais(pais).paginas++;
      }
    } else if (f.tienda === FILTRO_MODELO) {
      sumar(m.modelos, leerMarca(f.titulo).titulo || f.slug);
    } else {
      const marca = leerMarca(f.titulo);
      if (marca.pais) dePais(marca.pais).clics++;
      if (dia) dia.clics++;
      horasClics[horaMadrid(f.creado)]!++;
      const titulo = esCesta(f) ? marca.titulo.slice(MARCA_CESTA.length) : marca.titulo;
      sumar(m.productos, titulo || f.slug);
      sumar(m.tiendas, f.tienda ?? "sin tienda");
    }
  }
  return {
    total: totales(filas, tiendaVisita),
    dias: [...dias].map(([dia, c]) => ({ dia, ...c })),
    horas,
    horasClics,
    semana,
    origenes: ordenar(m.origenes),
    detalleOrigenes: ordenar(m.origenes).map((o) => ({ ...o, pagina: ordenar(porOrigen.get(o.nombre) ?? mapa(), 1)[0]?.nombre ?? "—" })),
    campanas: ordenar(m.campanas, 300), // todas: /central las agrupa por formato de reel; la lista enseña 20
    telegram: ordenar(m.telegram),
    paginas: ordenar(m.paginas),
    entradas: ordenar(m.entradas),
    busquedas: ordenar(m.busquedas),
    productos: ordenar(m.productos),
    tiendas: ordenar(m.tiendas),
    categorias: ordenar(m.categorias, 19),
    guias: ordenar(m.guias),
    secciones: ordenar(m.secciones),
    modelos: ordenar(m.modelos),
    aparatos: ordenar(m.aparatos),
    paises: ordenar(m.paises),
    detallePaises: ordenar(m.paises, 6).map((x) => {
      const d = detalle.get(x.nombre)!;
      return { pais: x.nombre, entradas: x.n, movil: d.movil, paginas: d.paginas, clics: d.clics, origenes: ordenar(d.origenes, 3), entra: ordenar(d.entradas, 3) };
    }),
    robots,
    clicsEnRafaga: rafaga,
  };
}

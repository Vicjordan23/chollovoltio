/**
 * Base de datos propia de Chollo Voltio: Cloudflare D1 (binding «BD» en wrangler.jsonc). Solo para el servidor.
 * Guarda el recuento sin cookies (páginas vistas y clics a Amazon) y las cifras que Vic apunta en el panel.
 * Si la base no está enlazada (build local, vista previa sin binding), todo devuelve vacío y la web sigue funcionando.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

interface Sentencia {
  bind(...valores: unknown[]): Sentencia;
  run(): Promise<unknown>;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
}
interface D1 {
  prepare(consulta: string): Sentencia;
  batch(sentencias: Sentencia[]): Promise<unknown>;
}

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS clics (id INTEGER PRIMARY KEY AUTOINCREMENT, creado TEXT NOT NULL, slug TEXT NOT NULL, tienda TEXT, titulo TEXT)`,
  `CREATE INDEX IF NOT EXISTS clics_creado ON clics (creado)`,
  `CREATE TABLE IF NOT EXISTS ingresos_afiliados (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, tienda TEXT NOT NULL, clics_tienda INTEGER NOT NULL DEFAULT 0, pedidos INTEGER NOT NULL DEFAULT 0, ventas_cents INTEGER NOT NULL DEFAULT 0, comision_cents INTEGER NOT NULL DEFAULT 0, estado TEXT NOT NULL DEFAULT 'pendiente', origen TEXT NOT NULL DEFAULT 'manual', notas TEXT, UNIQUE (fecha, tienda, origen))`,
  `CREATE TABLE IF NOT EXISTS metricas_redes (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, red TEXT NOT NULL, seguidores INTEGER, vistas INTEGER, interacciones INTEGER, notas TEXT, UNIQUE (fecha, red))`,
];

let preparada: Promise<D1 | null> | null = null;

/** La base, con las tablas creadas (una vez por arranque del Worker). null si no hay binding. */
export function bd(): Promise<D1 | null> {
  preparada ??= (async () => {
    try {
      const { env } = await getCloudflareContext({ async: true });
      const base = (env as unknown as { BD?: D1 }).BD;
      if (!base) return null;
      await base.batch(ESQUEMA.map((q) => base.prepare(q)));
      return base;
    } catch {
      preparada = null;
      return null;
    }
  })();
  return preparada;
}

export interface FilaClic {
  creado: string;
  slug: string;
  tienda: string | null;
  titulo: string | null;
}

export async function insertarClic(f: Omit<FilaClic, "creado">): Promise<void> {
  const base = await bd();
  await base?.prepare("INSERT INTO clics (creado, slug, tienda, titulo) VALUES (?, ?, ?, ?)").bind(new Date().toISOString(), f.slug, f.tienda, f.titulo).run();
}

/** Marcas de filas que no son clics a la tienda (visitas, filtro de modelo, robots). */
export interface FiltroClics {
  desde: string;
  hasta?: string;
  /** Solo estas tiendas (p. ej. «_visita»). */
  tiendas?: string[];
  /** Todas menos estas (los clics reales a Amazon). */
  sinTiendas?: string[];
  /** El título empieza por… */
  tituloEmpieza?: string;
}

function donde(f: FiltroClics): { sql: string; valores: unknown[] } {
  const partes = ["creado >= ?"];
  const valores: unknown[] = [f.desde];
  if (f.hasta) {
    partes.push("creado < ?");
    valores.push(f.hasta);
  }
  if (f.tiendas?.length) {
    partes.push(`tienda IN (${f.tiendas.map(() => "?").join(",")})`);
    valores.push(...f.tiendas);
  }
  if (f.sinTiendas?.length) {
    partes.push(`(tienda IS NULL OR tienda NOT IN (${f.sinTiendas.map(() => "?").join(",")}))`);
    valores.push(...f.sinTiendas);
  }
  if (f.tituloEmpieza) {
    partes.push("titulo LIKE ?");
    valores.push(`${f.tituloEmpieza}%`);
  }
  return { sql: partes.join(" AND "), valores };
}

/** Filas del filtro, de la más reciente a la más antigua. null si no hay base. */
export async function leerClics(f: FiltroClics, limite = 200_000): Promise<FilaClic[] | null> {
  const base = await bd();
  if (!base) return null;
  const w = donde(f);
  const r = await base.prepare(`SELECT creado, slug, tienda, titulo FROM clics WHERE ${w.sql} ORDER BY creado DESC LIMIT ?`).bind(...w.valores, limite).all<FilaClic>();
  return r.results;
}

export async function contarClics(f: FiltroClics): Promise<number | null> {
  const base = await bd();
  if (!base) return null;
  const w = donde(f);
  const r = await base.prepare(`SELECT COUNT(*) AS n FROM clics WHERE ${w.sql}`).bind(...w.valores).first<{ n: number }>();
  return r?.n ?? 0;
}

export async function primerClic(): Promise<string | null> {
  const base = await bd();
  const r = await base?.prepare("SELECT MIN(creado) AS c FROM clics").first<{ c: string | null }>();
  return r?.c ?? null;
}

export async function leerTabla<T>(tabla: "ingresos_afiliados" | "metricas_redes", orden = "fecha DESC"): Promise<T[] | null> {
  const base = await bd();
  if (!base) return null;
  return (await base.prepare(`SELECT * FROM ${tabla} ORDER BY ${orden} LIMIT 5000`).all<T>()).results;
}

/** Alta o sustitución de una fila con clave única (fecha+tienda+origen o fecha+red). */
export async function guardarFila(tabla: "ingresos_afiliados" | "metricas_redes", fila: Record<string, unknown>): Promise<boolean> {
  const base = await bd();
  if (!base) return false;
  const campos = Object.keys(fila);
  const claves = tabla === "ingresos_afiliados" ? "fecha, tienda, origen" : "fecha, red";
  const actualizar = campos.filter((c) => !claves.includes(c)).map((c) => `${c} = excluded.${c}`).join(", ");
  await base
    .prepare(`INSERT INTO ${tabla} (${campos.join(", ")}) VALUES (${campos.map(() => "?").join(", ")}) ON CONFLICT (${claves}) DO UPDATE SET ${actualizar}`)
    .bind(...campos.map((c) => fila[c] ?? null))
    .run();
  return true;
}

export async function borrarFila(tabla: "ingresos_afiliados" | "metricas_redes", id: number): Promise<boolean> {
  const base = await bd();
  if (!base) return false;
  await base.prepare(`DELETE FROM ${tabla} WHERE id = ?`).bind(id).run();
  return true;
}

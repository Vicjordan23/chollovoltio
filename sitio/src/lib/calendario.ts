/**
 * Calendario de publicación de guías y artículos «Los mejores…» (16/12/2026, pedido de vic: uno o más al día).
 *
 * Cada pieza puede llevar `publicar: "AAAA-MM-DD"`. Hasta ese día (hora de Madrid) no existe: no tiene página,
 * no sale en índices, enlaces ni sitemap. La web se recompila con cada commit del repo (los precios se guardan
 * cada 30 minutos), así que la pieza aparece sola el día que toca sin tocar nada.
 *
 * Para añadir más: escribe la guía en guias.ts o el artículo en rankings.ts con la siguiente fecha libre
 * (`npm run calendario` enseña lo programado) y, si quieres, `lecturas` con las rutas a las que debe enlazar.
 * Para probar cómo quedará un día concreto: HOY=2026-12-24 npm run build.
 */

/** Fecha de hoy en Madrid (AAAA-MM-DD). `HOY` la fija para probar. */
export function hoy(): string {
  const fijada = process.env.HOY;
  if (fijada && /^\d{4}-\d{2}-\d{2}$/.test(fijada)) return fijada;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** La pieza ya se puede publicar: no tiene fecha o su fecha ha llegado. */
export function yaPublicado(x: { publicar?: string }): boolean {
  return !x.publicar || x.publicar <= hoy();
}

/** Lo más reciente primero (las piezas sin fecha, las de siempre, al final en su orden). */
export function masRecientes<T extends { publicar?: string }>(lista: T[]): T[] {
  return [...lista].sort((a, b) => (b.publicar ?? "").localeCompare(a.publicar ?? ""));
}

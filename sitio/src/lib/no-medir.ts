/**
 * Navegadores del propietario que no deben contar como visitas ni como clics.
 * Se marca visitando cualquier página con `?sin-stats` o `?medir=no` (se deshace con `?con-stats` o `?medir=si`).
 * Con la marca tampoco se carga Google Analytics. No hay ningún enlace visible a estas direcciones.
 */
export const NO_MEDIR = "chollovoltio-no-medir";

export function cookieNoMedir(cookie: string | null): boolean {
  return !!cookie && cookie.split(";").some((c) => c.trim() === `${NO_MEDIR}=1`);
}

/** Lo que pide la dirección actual: "no" = dejar de medir este navegador, "si" = volver a medirlo. */
export function pedidoMedir(busqueda: string): "no" | "si" | null {
  const p = new URLSearchParams(busqueda);
  if (p.has("sin-stats") || p.get("medir") === "no") return "no";
  if (p.has("con-stats") || p.get("medir") === "si") return "si";
  return null;
}

import { comprobarAdmin } from "@/lib/admin";
import { TIENDA_VISITA } from "@/lib/clics";
import { periodo } from "@/lib/panel";
import { leerClics } from "@/lib/bd";
import { resumirTrafico, totales, type Fila } from "@/lib/trafico";

const respuesta = (cuerpo: object, status = 200) => Response.json(cuerpo, { status, headers: { "Cache-Control": "no-store" } });

/** Visitas, origen, páginas y clics del periodo, y totales del periodo anterior. Solo administradores. */
export async function GET(req: Request) {
  const a = await comprobarAdmin(req);
  if ("error" in a) return respuesta({ error: a.error }, a.status);
  const per = periodo(new URL(req.url).searchParams.get("periodo") ?? "");
  // El periodo anterior es el mismo tramo desplazado hacia atrás (si hoy aún no ha acabado, se compara hasta la misma hora).
  const desde = Date.parse(per.desde);
  const largo = Date.parse(per.hasta) - desde;
  const hasta = Math.min(Date.now(), desde + largo);
  const leidas = await leerClics({ desde: new Date(desde - largo).toISOString(), hasta: per.hasta });
  if (!leidas) return respuesta({ error: "No se pudieron leer las visitas (falta enlazar la base D1 «BD»)." }, 503);
  const filas: Fila[] = leidas;
  const recortado = false;
  const actuales = filas.filter((f) => Date.parse(f.creado) >= desde);
  const anteriores = filas.filter((f) => Date.parse(f.creado) < hasta - largo);
  return respuesta({ recortado, anterior: totales(anteriores, TIENDA_VISITA), ...resumirTrafico(actuales, per.fechaDesde, per.fechaHasta, TIENDA_VISITA) });
}

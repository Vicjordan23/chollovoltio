import { sinRafagas, TIENDA_ROBOT } from "@/lib/robots";
import { colaContenido } from "@/lib/cola-contenido";
import { TIENDA_MODELO, TIENDA_VISITA } from "@/lib/clics";
import { periodo } from "@/lib/panel";
import { leerClics } from "@/lib/bd";

export const dynamic = "force-dynamic";

/** Lista pública de lo que toca escribir (sin cifras de clics): la lee la tarea que redacta las reviews. */
export async function GET() {
  const semana = periodo("7");
  const filas = await leerClics({ desde: semana.desde, hasta: semana.hasta, sinTiendas: [TIENDA_VISITA, TIENDA_ROBOT, TIENDA_MODELO] }, 1000);
  if (!filas) return Response.json({ error: "Sin datos." }, { status: 503 });
  const cola = colaContenido(sinRafagas(filas)).map(({ que, nombre, slugs }) => ({ que, nombre, slugs }));
  return Response.json(cola, { headers: { "Cache-Control": "public, max-age=900, s-maxage=900" } });
}

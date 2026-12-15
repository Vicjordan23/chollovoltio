import { MODELOS_WEB, nombreModelo } from "@/core";
import { desdeLaWeb, registrarClic, TIENDA_MODELO } from "@/lib/clics";

/** Clic en el filtro «¿Qué eléctrico tienes?». Solo se anota qué modelo se ha pulsado. */
export async function POST(request: Request) {
  const id = (await request.text().catch(() => "")).slice(0, 40);
  const nombre = MODELOS_WEB.some((m) => m.id === id) ? nombreModelo(id) : null;
  if (nombre && desdeLaWeb(request)) await registrarClic({ slug: id, tienda: TIENDA_MODELO, titulo: nombre }, request.headers);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

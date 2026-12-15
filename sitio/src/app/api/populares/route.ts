import { sinRafagas, TIENDA_ROBOT } from "@/lib/robots";
import { cholloPorSlug } from "@/datos/chollos";
import { TIENDA_MODELO, TIENDA_VISITA } from "@/lib/clics";
import { popular } from "@/lib/populares";
import { leerClics } from "@/lib/bd";

/** Los productos con más clics de los últimos 30 días. Solo devuelve datos del catálogo, ninguna cifra. */
export async function GET() {
  const desde = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const filas = await leerClics({ desde, sinTiendas: [TIENDA_VISITA, TIENDA_ROBOT, TIENDA_MODELO] }, 1000);
  const clics = filas ? sinRafagas(filas) : [];
  const cuenta = new Map<string, number>();
  for (const c of clics) cuenta.set(c.slug, (cuenta.get(c.slug) ?? 0) + 1);
  const productos = [...cuenta]
    .sort((a, b) => b[1] - a[1])
    .flatMap(([slug]) => {
      const c = cholloPorSlug(slug);
      return c ? [popular(c)] : [];
    })
    .slice(0, 8);
  return Response.json({ productos }, { headers: { "Cache-Control": "public, max-age=600" } });
}

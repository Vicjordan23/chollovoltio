import { leerClics } from "@/lib/bd";
import { TIENDA_VISITA } from "@/lib/clics";
import { periodo } from "@/lib/panel";
import { totales, type Fila } from "@/lib/trafico";

const respuesta = (cuerpo: object, status = 200) =>
  Response.json(cuerpo, { status, headers: { "Cache-Control": status === 200 ? "public, s-maxage=300, max-age=60" : "no-store", "Access-Control-Allow-Origin": "*" } });

/**
 * Resumen público para el widget del móvil: SOLO tres cifras por periodo (visitas, páginas vistas y clics a Amazon),
 * sin páginas, productos, países ni ningún dato de personas. Las mismas cuentas que el panel /admin.
 */
export async function GET() {
  const hoy = periodo("hoy");
  const treinta = periodo("30");
  const filas: Fila[] | null = await leerClics({ desde: treinta.desde, hasta: treinta.hasta });
  if (!filas) return respuesta({ error: "sin datos" }, 503);
  const cifras = (p: { desde: string }) => {
    const t = totales(filas.filter((f) => Date.parse(f.creado) >= Date.parse(p.desde)), TIENDA_VISITA);
    return { visitas: t.entradas, paginas: t.paginas, clics: t.clics };
  };
  return respuesta({ web: "chollovoltio", generado: new Date().toISOString(), hoy: cifras(hoy), d7: cifras(periodo("7")), d30: cifras(treinta) });
}

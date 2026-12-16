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
  const ayer = periodo("ayer");
  const ahora = Date.now();
  const horas = Math.floor((ahora - Date.parse(hoy.desde)) / 3600000); // horas completas de hoy; hoy y ayer se comparan hasta esa hora
  const transcurrido = horas * 3600000;
  const filas: Fila[] | null = await leerClics({ desde: treinta.desde, hasta: treinta.hasta });
  if (!filas) return respuesta({ error: "sin datos" }, 503);
  const cifrasEntre = (desde: number, hasta: number) => {
    const t = totales(filas.filter((f) => { const ms = Date.parse(f.creado); return ms >= desde && ms < hasta; }), TIENDA_VISITA);
    return { visitas: t.entradas, paginas: t.paginas, clics: t.clics };
  };
  const cifras = (p: { desde: string }) => cifrasEntre(Date.parse(p.desde), Infinity);
  return respuesta({ web: "chollovoltio", generado: new Date().toISOString(), hoy: cifras(hoy), d7: cifras(periodo("7")), d30: cifras(treinta), ayer: cifrasEntre(Date.parse(ayer.desde), Date.parse(ayer.hasta)), hasta_hora: horas, hoy_h: cifrasEntre(Date.parse(hoy.desde), Date.parse(hoy.desde) + transcurrido), ayer_h: cifrasEntre(Date.parse(ayer.desde), Date.parse(ayer.desde) + transcurrido) });
}

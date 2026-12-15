import { comprobarAdmin } from "@/lib/admin";
import { guardarFila, leerTabla } from "@/lib/bd";
import { datosCanales } from "@/lib/telegram-datos";

const REDES = ["tiktok", "youtube", "instagram", "facebook", "pinterest"];

const respuesta = (cuerpo: object, status = 200) => Response.json(cuerpo, { status, headers: { "Cache-Control": "no-store" } });

/** Telegram en directo y el histórico de las demás redes. Solo administradores. */
export async function GET(req: Request) {
  const a = await comprobarAdmin(req);
  if ("error" in a) return respuesta({ error: a.error }, a.status);
  const [telegram, metricas] = await Promise.all([datosCanales(true), leerTabla("metricas_redes")]);
  return respuesta({
    telegram,
    metricas: metricas ?? [],
    aviso: metricas ? null : "Falta enlazar la base D1 «BD» al Worker.",
  });
}

/** Alta o corrección de las cifras de una red en un día. Un campo vacío se guarda como «sin dato». */
export async function POST(req: Request) {
  const a = await comprobarAdmin(req);
  if ("error" in a) return respuesta({ error: a.error }, a.status);
  const j = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const entero = (v: unknown) => (v === "" || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Math.max(0, Math.trunc(Number(v))));
  const red = String(j.red ?? "");
  const fecha = String(j.fecha ?? "");
  if (!REDES.includes(red) || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return respuesta({ error: "Indica red y fecha." }, 400);
  const ok = await guardarFila("metricas_redes", {
      fecha,
      red,
      seguidores: entero(j.seguidores),
      vistas: entero(j.vistas),
      interacciones: entero(j.interacciones),
      notas: String(j.notas ?? "").slice(0, 300) || null,
  });
  return ok ? respuesta({ ok: true }) : respuesta({ error: "No se pudo guardar." }, 500);
}

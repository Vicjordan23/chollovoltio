/**
 * Acceso al panel: la clave va en el secreto ADMIN_CLAVE del Worker (Cloudflare → chollovoltio-web → Settings → Runtime
 * Variables and secrets). El panel la manda como «Authorization: Bearer <clave>». Sin secreto, el panel está cerrado.
 */
function iguales(a: string, b: string): boolean {
  const ta = new TextEncoder().encode(a);
  const tb = new TextEncoder().encode(b);
  let dif = ta.length ^ tb.length;
  for (let i = 0; i < Math.max(ta.length, tb.length); i++) dif |= (ta[i] ?? 0) ^ (tb[i] ?? 0);
  return dif === 0;
}

export async function comprobarAdmin(req: Request): Promise<{ id: string } | { error: string; status: number }> {
  const clave = process.env.ADMIN_CLAVE?.trim();
  if (!clave) return { error: "Panel no activado: falta el secreto ADMIN_CLAVE en Cloudflare.", status: 503 };
  const dada = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!dada || !iguales(dada, clave)) return { error: "Clave incorrecta.", status: 401 };
  return { id: "admin" };
}

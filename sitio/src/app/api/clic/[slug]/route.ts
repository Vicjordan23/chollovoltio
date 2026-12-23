import { cholloPorSlug } from "@/datos/chollos";
import { desdeLaWeb, registrarClic } from "@/lib/clics";
import { nombreDeClic } from "@/lib/kits";

/**
 * Clic en «Ver en Amazon» o «Añadir a la cesta». Lo envía el navegador (sendBeacon) cuando una persona pulsa el botón.
 * No se cuenta al pedir /ir/<slug>: muchos robots piden esa dirección sin que nadie pulse nada.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/clic/[slug]">) {
  const { slug } = await params;
  if (desdeLaWeb(request) && /^[a-z0-9-]{1,90}$/.test(slug)) {
    const kit = nombreDeClic(slug);
    const c = cholloPorSlug(slug) ?? (kit ? { tienda: "amazon", titulo: `Kit: ${kit}` } : undefined);
    if (c) {
      const cesta = new URL(request.url).searchParams.get("tipo") === "cesta";
      await registrarClic({ slug, tienda: c.tienda, titulo: c.titulo, cesta }, request.headers);
    }
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

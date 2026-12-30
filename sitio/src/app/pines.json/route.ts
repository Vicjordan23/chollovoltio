import { pines } from "@/lib/pines";

export const dynamic = "force-static";

/** Textos para los pins de Pinterest; los lee pines.py. Se genera en el build. */
export function GET() {
  return new Response(JSON.stringify(pines()), { headers: { "Content-Type": "application/json; charset=utf-8", "X-Robots-Tag": "noindex" } });
}

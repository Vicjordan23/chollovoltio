import Link from "@/components/Enlace";
import { PortadaGuia } from "@/components/PortadaGuia";
import { Seccion } from "@/components/Seccion";
import type { Guia } from "@/lib/guias";

/** Guías con las fotos de sus productos, en su recuadro. */
export function GuiasPortada({ titulo, guias, todas = false }: { titulo: string; guias: Guia[]; todas?: boolean }) {
  if (guias.length === 0) return null;
  return (
    <Seccion id="guias" icono="📚" titulo={titulo} color="#1f4e79" enlace={todas ? { href: "/guias", texto: "Todas las guías →" } : undefined}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] sm:gap-3">
        {guias.map((g) => (
          <li key={g.slug}>
            <Link href={`/guias/${g.slug}`} className="tarjeta-viva flex h-full flex-col gap-2 rounded-2xl border border-tarjeta-borde bg-tarjeta p-3 hover:border-verde-boton">
              <PortadaGuia slug={g.slug} className="h-24 sm:h-28" />
              <span className="text-sm font-semibold">{g.h1}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

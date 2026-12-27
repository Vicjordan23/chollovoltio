import Link from "@/components/Enlace";
import type { Guia } from "@/lib/guias";

/** Enlaces a guías en rejilla compacta (cómoda de pulsar en el móvil). */
export function ListaGuias({ titulo, guias }: { titulo: string; guias: Guia[] }) {
  if (guias.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl font-semibold">{titulo}</h2>
      <ul className="grid gap-2 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
        {guias.map((g) => (
          <li key={g.slug}>
            <Link href={`/guias/${g.slug}`} className="tarjeta-viva block h-full rounded-xl border border-tarjeta-borde bg-tarjeta px-4 py-3 text-sm font-medium hover:border-verde-boton">
              {g.h1}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

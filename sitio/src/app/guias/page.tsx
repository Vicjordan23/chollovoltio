import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { jsonLdColeccion } from "@/core";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { PortadaGuia } from "@/components/PortadaGuia";
import { GUIAS } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const metadata: Metadata = metaPagina({
  titulo: "Guías de compra de accesorios para coche eléctrico",
  descripcion:
    "Guías para elegir accesorios para tu coche eléctrico: cable Tipo 2, baliza V16, alfombrillas, maletero y más, con el precio y qué comprobar antes de comprar.",
  ruta: "/guias",
});

export default function IndiceGuias() {
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Guías de compra", ruta: "/guias" }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/guias`,
          nombre: "Guías de compra de accesorios para coche eléctrico",
          descripcion: "Guías para elegir accesorios para coche eléctrico.",
          elementos: GUIAS.map((g) => ({ nombre: g.h1, url: `${SITIO}/guias/${g.slug}` })),
        })}
      />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Guías de compra de accesorios para coche eléctrico</h1>
        <p className="text-texto-suave">
          Qué mirar antes de comprar, qué encaja con tu modelo y opciones con su precio en Amazon.es. Sin
          puntuaciones inventadas: solo consejos de compra y productos reales del catálogo.
        </p>
      </section>
      <ul className="grid gap-4 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
        {GUIAS.map((g, i) => (
          <li key={g.slug}>
            <Link href={`/guias/${g.slug}`} className="flex h-full flex-col gap-2 rounded-xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
              <PortadaGuia slug={g.slug} prioridad={i < 3} />
              <span className="text-lg font-semibold">{g.h1}</span>
              <span className="text-sm text-texto-suave">{g.resumen}</span>
              <span className="mt-auto text-sm font-medium text-verde-boton">Leer la guía →</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

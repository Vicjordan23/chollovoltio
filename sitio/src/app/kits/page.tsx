import { jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { SelloPrecio } from "@/components/SelloPrecio";
import { TarjetaKit } from "@/components/TarjetaKit";
import { KITS } from "@/lib/kits";
import { PAGINA_KITS } from "@/lib/kits-datos";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const metadata = metaPagina({ titulo: PAGINA_KITS.titulo, descripcion: PAGINA_KITS.descripcion, ruta: "/kits" });

export default function PaginaKits() {
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Kits en un clic", ruta: "/kits" }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/kits`,
          nombre: PAGINA_KITS.h1,
          descripcion: PAGINA_KITS.descripcion,
          elementos: KITS.map(({ kit }) => ({ nombre: kit.nombre, url: `${SITIO}/kits/${kit.slug}` })),
        })}
      />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">{PAGINA_KITS.h1}</h1>
        <p className="text-texto-suave">{PAGINA_KITS.intro}</p>
        <SelloPrecio />
      </section>
      <ul className="grid gap-4 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
        {KITS.map((k) => (
          <TarjetaKit key={k.kit.slug} k={k} />
        ))}
      </ul>
      <AvisoTelegram pos="kits" />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { GuiasPortada } from "@/components/GuiasPortada";
import { JsonLd } from "@/components/JsonLd";
import { KitsWeb } from "@/components/KitsWeb";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { SelloPrecio } from "@/components/SelloPrecio";
import { TarjetaCompra } from "@/components/TarjetaCompra";
import { comparativaPorId } from "@/lib/comparativas";
import { GUIA_POR_SLUG } from "@/lib/guias";
import { kitsDe } from "@/lib/kits";
import { ofertaDe } from "@/lib/ofertas";
import { bloquesDe, COLORES, SECCION_POR_SLUG, SECCIONES, TITULO_SECCIONES } from "@/lib/secciones";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;

export function generateStaticParams() {
  return SECCIONES.map((s) => ({ seccion: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/para/[seccion]">): Promise<Metadata> {
  const s = SECCION_POR_SLUG.get((await params).seccion);
  return s ? metaPagina({ titulo: s.titulo, descripcion: s.descripcion, ruta: `/para/${s.slug}` }) : {};
}

export default async function PaginaSeccion({ params }: PageProps<"/para/[seccion]">) {
  const s = SECCION_POR_SLUG.get((await params).seccion);
  if (!s) notFound();
  const bloques = bloquesDe(s);
  const guias = s.guias.flatMap((g) => GUIA_POR_SLUG.get(g) ?? []);
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: s.nombre, ruta: `/para/${s.slug}` }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/para/${s.slug}`,
          nombre: s.h1,
          descripcion: s.descripcion,
          elementos: bloques.flatMap((x) => x.lista.slice(0, 3)).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <section className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-semibold">
          <span aria-hidden>{s.icono}</span> {s.h1}
        </h1>
        {s.intro.map((p) => (
          <p key={p.slice(0, 30)} className="text-texto-suave">{p}</p>
        ))}
        <ul className="list-disc space-y-1 pl-5 text-texto-suave">
          {s.consejos.map((t) => (
            <li key={t.slice(0, 30)}>{t}</li>
          ))}
        </ul>
        {s.utiles.map((u) => (
          <Link key={u.ruta} href={u.ruta} className="w-fit font-medium text-verde-boton hover:underline">{u.texto} →</Link>
        ))}
        <SelloPrecio />
      </section>
      <KitsWeb kits={kitsDe(s.slug)} enlace />
      {bloques.map(({ b, lista }, i) => {
        const comparativa = b.comparativa ? comparativaPorId(b.comparativa) : undefined;
        return (
          <Seccion
            key={b.titulo}
            icono={b.icono}
            titulo={b.titulo}
            color={COLORES[i % COLORES.length]!}
            enlace={comparativa && { href: `/comparativas/${comparativa.id}`, texto: "Comparar →" }}
          >
            {b.texto && <p className="max-w-3xl">{b.texto}</p>}
            <ul className="rejilla-compra">
              {lista.map((c, j) => (
                <TarjetaCompra key={c.id} chollo={c} oferta={ofertaDe(c.id)} prioridad={i === 0 && j < 2} />
              ))}
            </ul>
          </Seccion>
        );
      })}
      <GuiasPortada titulo="Para leer antes de comprar" guias={guias} />
      <AvisoTelegram pos="para" />
      <nav aria-label={TITULO_SECCIONES} className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">{TITULO_SECCIONES}</h2>
        <ul className="flex flex-wrap gap-2">
          {SECCIONES.filter((o) => o.slug !== s.slug).map((o) => (
            <li key={o.slug}>
              <Link href={`/para/${o.slug}`} className="block rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-semibold hover:border-verde-boton">
                <span aria-hidden>{o.icono}</span> {o.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

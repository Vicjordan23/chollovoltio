import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { fotoConAncho, jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { CestaKit } from "@/components/CestaKit";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { SelloPrecio } from "@/components/SelloPrecio";
import { TarjetaKit } from "@/components/TarjetaKit";
import { finalDe } from "@/datos/chollos";
import { KIT_POR_SLUG, KITS } from "@/lib/kits";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;

export function generateStaticParams() {
  return KITS.map(({ kit }) => ({ kit: kit.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kits/[kit]">): Promise<Metadata> {
  const k = KIT_POR_SLUG.get((await params).kit)?.kit;
  return k ? metaPagina({ titulo: k.titulo, descripcion: k.descripcion, ruta: `/kits/${k.slug}` }) : {};
}

export default async function PaginaKit({ params }: PageProps<"/kits/[kit]">) {
  const k = KIT_POR_SLUG.get((await params).kit);
  if (!k) notFound();
  const { kit, piezas } = k;
  const i = KITS.indexOf(k);
  const otros = [...KITS.slice(i + 1), ...KITS.slice(0, i)].slice(0, 3);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: "Kits en un clic", ruta: "/kits" }, { nombre: kit.nombre, ruta: `/kits/${kit.slug}` }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/kits/${kit.slug}`,
          nombre: kit.titulo,
          descripcion: kit.descripcion,
          elementos: piezas.map(({ chollo }) => ({ nombre: chollo.titulo, url: `${SITIO}/chollo/${chollo.slug}` })),
        })}
      />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">
          <span aria-hidden>{kit.icono}</span> {kit.titulo}
        </h1>
        <p className="text-texto-suave">{kit.intro}</p>
      </section>
      <Seccion icono="🧺" titulo="Qué lleva" color="#a34a00">
        <p>Quita la marca de lo que ya tengas. Lo demás va junto a tu cesta de Amazon, donde puedes revisarlo antes de pagar.</p>
        <CestaKit
          slug={kit.slug}
          nombre={kit.nombre}
          productos={piezas.map(({ pieza, chollo }) => ({
            asin: chollo.id,
            slug: chollo.slug,
            pieza: pieza.nombre,
            porque: pieza.porque,
            titulo: chollo.titulo,
            foto: fotoConAncho(chollo.foto, 200),
            precio: finalDe(chollo),
            desde: chollo.desde,
            marcado: !pieza.opcional,
          }))}
        />
        <SelloPrecio />
      </Seccion>
      <section className="flex ancho-texto flex-col gap-3">
        <h2 className="text-2xl font-semibold">Antes de comprar</h2>
        <ul className="list-disc space-y-1 pl-5">
          {kit.ojo.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {kit.utiles?.map((u) => (
          <Link key={u.ruta} href={u.ruta} className="w-fit font-medium text-verde-boton hover:underline">{u.texto} →</Link>
        ))}
      </section>
      <AvisoTelegram pos="kits" />
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Otros kits</h2>
        <ul className="grid gap-4 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
          {otros.map((o) => (
            <TarjetaKit key={o.kit.slug} k={o} />
          ))}
        </ul>
      </section>
    </main>
  );
}

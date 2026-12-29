import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { CargaDelModelo } from "@/components/CargaDelModelo";
import { Faq } from "@/components/Faq";
import { FuenteFicha } from "@/components/FuenteFicha";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { TiraChollos } from "@/components/TiraChollos";
import { esMono, kmPorNoche, preguntasCargador, productosDeCarga, respuestaCargador, rutaCargador } from "@/lib/cargador";
import { FICHA_POR_ID, FICHAS_TOP, mayor, num } from "@/lib/fichas";
import { GUIA_POR_SLUG } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return FICHAS_TOP.map((f) => ({ slug: f.id }));
}

export async function generateMetadata({ params }: PageProps<"/coches/[slug]/cargador">): Promise<Metadata> {
  const f = FICHA_POR_ID.get((await params).slug);
  if (!f) return {};
  return metaPagina({
    titulo: `Cargador para ${f.nombre}: cuál comprar y qué cable`,
    descripcion: `Qué cargador de casa y qué cable Tipo 2 necesita el ${f.nombre} (${num(mayor(f).ac)} kW en alterna), cuántos km gana por noche y cuánto tarda en cargar.`,
    ruta: rutaCargador(f.id),
  });
}

const GUIAS_DE_CARGA = ["wallbox-cargador-de-pared-cual-comprar", "cargador-portatil-coche-electrico-cual-comprar", "cable-tipo-2-cual-comprar", "cargar-coche-electrico-en-enchufe-normal"].flatMap((s) => GUIA_POR_SLUG.get(s) ?? []);

export default async function PaginaCargador({ params }: PageProps<"/coches/[slug]/cargador">) {
  const f = FICHA_POR_ID.get((await params).slug);
  if (!f) notFound();
  const v = mayor(f);
  const { cables, cargadores } = productosDeCarga(f);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }, { nombre: f.nombre, ruta: `/coches/${f.id}` }, { nombre: "Cargador y cable", ruta: rutaCargador(f.id) }]} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">Qué cargador y qué cable necesita el {f.nombre}</h1>
        <div className="flex flex-col gap-2 rounded-xl border-l-4 border-verde-boton bg-superficie p-4 text-lg">
          {respuestaCargador(f).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>
      <TiraChollos titulo="Cargadores para casa" etiqueta="Cargadores para casa" lista={cargadores} />
      <Seccion icono="🌙" titulo="Cuántos kilómetros ganas en una noche" color="#1d4e89">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kmPorNoche(f).map((x) => (
            <li key={x.punto} className="flex flex-col rounded-xl border border-tarjeta-borde bg-tarjeta p-4">
              <span className="text-2xl font-extrabold text-verde-boton">{x.llena ? "Batería llena" : `${x.km} km`}</span>
              <span className="text-sm text-texto-suave">{x.punto}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm">
          Cálculo nuestro para 8 horas, con un 10 % de pérdidas y la autonomía real estimada de la versión con más batería ({num(v.kwh)} kWh, {num(v.real)} km). En invierno serán menos.
          {!esMono(f) && " Con una sola fase, comprueba en el manual que tu versión admite 32 A."}
        </p>
      </Seccion>
      <CargaDelModelo modelo={f.id} nombre={f.nombre} />
      <TiraChollos titulo="Cables Tipo 2 para la calle" etiqueta="Cables Tipo 2" lista={cables} />
      <Faq preguntas={preguntasCargador(f)} />
      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Antes de comprar</h2>
        <ul className="list-disc space-y-1 pl-5">
          {GUIAS_DE_CARGA.map((g) => (
            <li key={g.slug}>
              <Link href={`/guias/${g.slug}`} className="font-medium text-verde-boton hover:underline">{g.h1}</Link>
            </li>
          ))}
          <li>
            <Link href={`/coches/${f.id}`} className="font-medium text-verde-boton hover:underline">Ficha del {f.nombre}: maletero, medidas y autonomía</Link>
          </li>
        </ul>
      </section>
      <nav aria-label="Cargador para otros coches" className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">¿Tienes otro coche?</h2>
        <ul className="flex flex-wrap gap-2">
          {FICHAS_TOP.filter((o) => o.id !== f.id).map((o) => (
            <li key={o.id}>
              <Link href={rutaCargador(o.id)} className="block rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-semibold hover:border-verde-boton">{o.nombre}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <FuenteFicha />
      <AvisoTelegram pos="coches" />
    </main>
  );
}

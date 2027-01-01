import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import Link from "@/components/Enlace";
import { Faq } from "@/components/Faq";
import { Migas } from "@/components/Migas";
import { TiraChollos } from "@/components/TiraChollos";
import { chollosDeCategoria, chollosSoloDeModelo, primeros } from "@/datos/chollos";
import { rutaCargador } from "@/lib/cargador";
import { esTop, FICHA_POR_ID } from "@/lib/fichas";
import { PROBLEMAS_POR_ID, rutaProblemas } from "@/lib/problemas";
import { grupos, RECAMBIOS, RECAMBIOS_POR_ID, rutaRecambios } from "@/lib/recambios";
import { metaPagina } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return RECAMBIOS.map((r) => ({ slug: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/coches/[slug]/recambios">): Promise<Metadata> {
  const r = RECAMBIOS_POR_ID.get((await params).slug);
  return r ? metaPagina({ titulo: r.titulo, descripcion: r.descripcion, ruta: rutaRecambios(r.id) }) : {};
}

const ENLACE = "font-medium text-verde-boton hover:underline";

export default async function PaginaRecambios({ params }: PageProps<"/coches/[slug]/recambios">) {
  const { slug } = await params;
  const r = RECAMBIOS_POR_ID.get(slug);
  const f = FICHA_POR_ID.get(slug);
  if (!r || !f) notFound();
  const { grupos: piezas, fuentes, sinDato } = grupos(r);
  const propios = primeros(chollosSoloDeModelo(f.id), 6);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }, { nombre: f.nombre, ruta: `/coches/${f.id}` }, { nombre: "Recambios y medidas", ruta: rutaRecambios(f.id) }]} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">{f.nombre}: recambios y medidas</h1>
        <div className="flex flex-col gap-2 rounded-xl border-l-4 border-verde-boton bg-superficie p-4 text-lg">
          {r.respuesta.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Qué lleva cada pieza</h2>
        <dl className="grid gap-3 md:grid-cols-2">
          {piezas.map((g) => (
            <div key={g.nombre} className="flex flex-col gap-2 rounded-xl border border-tarjeta-borde bg-tarjeta p-4">
              <dt className="font-semibold">{g.nombre}</dt>
              {g.filas.map((p) => (
                <dd key={p.medida + p.version} className="flex flex-col gap-0.5">
                  <span className="text-lg">
                    {p.medida}
                    <sup>
                      <a href={`#fuente-${p.n}`} aria-label={`Fuente ${p.n}`} className="px-0.5 text-verde-boton hover:underline">{p.n}</a>
                    </sup>
                  </span>
                  <span className="text-sm text-texto-suave">{p.version}</span>
                  {p.nota && <span className="text-sm text-texto-suave">{p.nota}</span>}
                </dd>
              ))}
              {g.categoria && chollosDeCategoria(g.categoria).length > 0 && (
                <dd className="mt-auto pt-1"><Link href={`/categoria/${g.categoria}`} className={ENLACE}>{g.gancho} →</Link></dd>
              )}
            </div>
          ))}
        </dl>
        {sinDato.length > 0 && (
          <p className="ancho-texto text-sm text-texto-suave">
            No hemos encontrado una fuente fiable para: {sinDato.join(", ")}. Antes de comprar esas piezas, míralo en el manual o en el concesionario.
          </p>
        )}
      </section>

      {propios.length > 0 && <TiraChollos titulo={`Accesorios a medida del ${f.nombre}`} etiqueta={`Accesorios para ${f.nombre}`} lista={propios} />}
      <Faq preguntas={r.preguntas} />

      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Te puede servir</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li><Link href={`/coches/${f.id}`} className={ENLACE}>Ficha del {f.nombre}: maletero, medidas y autonomía</Link></li>
          {esTop(f) && <li><Link href={rutaCargador(f.id)} className={ENLACE}>Qué cargador y qué cable necesita el {f.nombre}</Link></li>}
          {PROBLEMAS_POR_ID.has(f.id) && <li><Link href={rutaProblemas(f.id)} className={ENLACE}>Problemas conocidos del {f.nombre}</Link></li>}
          {RECAMBIOS.filter((o) => o.id !== r.id).map((o) => (
            <li key={o.id}><Link href={rutaRecambios(o.id)} className={ENLACE}>Recambios del {FICHA_POR_ID.get(o.id)!.nombre}</Link></li>
          ))}
        </ul>
      </section>
      <AvisoTelegram pos="coches" />

      <section className="flex ancho-texto flex-col gap-2 text-sm text-texto-suave">
        <h2 className="font-semibold">Fuentes, consultadas el {r.fecha}</h2>
        <ol className="space-y-1">
          {fuentes.map((u, i) => (
            <li key={u} id={`fuente-${i + 1}`} className="scroll-mt-24">
              {i + 1}. {new URL(u).hostname.replace(/^www\./, "")}{" "}
              <a href={u} target="_blank" rel="noopener nofollow" className="text-verde-boton hover:underline">Ver</a>
            </li>
          ))}
        </ol>
        <p>Chollo Voltio no es una web oficial de {f.nombre.split(" ")[0]}. Las medidas cambian según la versión y el año: confirma la tuya en el manual o en la etiqueta del coche.</p>
      </section>
    </main>
  );
}

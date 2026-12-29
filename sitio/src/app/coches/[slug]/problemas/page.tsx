import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { Faq } from "@/components/Faq";
import { Migas } from "@/components/Migas";
import { TextoNotas } from "@/components/TextoNotas";
import { TiraChollos } from "@/components/TiraChollos";
import { chollosSoloDeModelo, primeros } from "@/datos/chollos";
import { rutaCargador } from "@/lib/cargador";
import { esTop, FICHA_POR_ID } from "@/lib/fichas";
import { FECHA_PROBLEMAS, PROBLEMAS, PROBLEMAS_POR_ID, rutaProblemas } from "@/lib/problemas";
import { metaPagina } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROBLEMAS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/coches/[slug]/problemas">): Promise<Metadata> {
  const p = PROBLEMAS_POR_ID.get((await params).slug);
  return p ? metaPagina({ titulo: p.titulo, descripcion: p.descripcion, ruta: rutaProblemas(p.id) }) : {};
}

const ENLACE = "font-medium text-verde-boton hover:underline";

export default async function PaginaProblemas({ params }: PageProps<"/coches/[slug]/problemas">) {
  const { slug } = await params;
  const p = PROBLEMAS_POR_ID.get(slug);
  const f = FICHA_POR_ID.get(slug);
  if (!p || !f) notFound();
  const propios = primeros(chollosSoloDeModelo(f.id), 6);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }, { nombre: f.nombre, ruta: `/coches/${f.id}` }, { nombre: "Problemas", ruta: rutaProblemas(f.id) }]} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">{f.nombre}: problemas conocidos y llamadas a revisión</h1>
        <div className="flex flex-col gap-2 rounded-xl border-l-4 border-verde-boton bg-superficie p-4 text-lg">
          {p.respuesta.map((t) => (
            <p key={t}><TextoNotas texto={t} /></p>
          ))}
        </div>
        <ul className="list-disc space-y-1 pl-5">
          {p.claves.map((t) => (
            <li key={t}><TextoNotas texto={t} /></li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Resumen de fallos y soluciones</h2>
        <div className="overflow-x-auto rounded-xl border border-borde" tabIndex={0} role="region" aria-label="Resumen de fallos y soluciones">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-superficie">
              <tr>
                {p.tabla.cabeceras.map((c) => (
                  <th key={c} scope="col" className="p-3">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.tabla.filas.map(([fallo, ...resto]) => (
                <tr key={fallo} className="border-t border-borde align-top">
                  <th scope="row" className="p-3 font-semibold"><TextoNotas texto={fallo} /></th>
                  {resto.map((celda, i) => (
                    <td key={i} className="p-3"><TextoNotas texto={celda} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {p.tabla.nota && <p className="ancho-texto text-sm text-texto-suave"><TextoNotas texto={p.tabla.nota} /></p>}
      </section>

      {p.secciones.map((s) => (
        <section key={s.titulo} className="flex ancho-texto flex-col gap-2">
          <h2 className="text-2xl font-semibold">{s.titulo}</h2>
          {s.bloques.map((b, i) =>
            typeof b === "string" ? (
              <p key={i}><TextoNotas texto={b} /></p>
            ) : (
              <ul key={i} className="list-disc space-y-1 pl-5">
                {b.map((t) => (
                  <li key={t}><TextoNotas texto={t} /></li>
                ))}
              </ul>
            ),
          )}
        </section>
      ))}

      <Faq preguntas={p.preguntas} />
      {propios.length > 0 && <TiraChollos titulo={`Accesorios a medida del ${f.nombre}`} etiqueta={`Accesorios para ${f.nombre}`} lista={propios} />}

      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Te puede servir</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li><Link href={`/coches/${f.id}`} className={ENLACE}>Ficha del {f.nombre}: maletero, medidas y autonomía</Link></li>
          {esTop(f) && <li><Link href={rutaCargador(f.id)} className={ENLACE}>Qué cargador y qué cable necesita el {f.nombre}</Link></li>}
          {PROBLEMAS.filter((o) => o.id !== p.id).map((o) => (
            <li key={o.id}><Link href={rutaProblemas(o.id)} className={ENLACE}>Problemas del {FICHA_POR_ID.get(o.id)!.nombre}</Link></li>
          ))}
        </ul>
      </section>
      <AvisoTelegram pos="coches" />

      <section className="flex ancho-texto flex-col gap-2 text-sm text-texto-suave">
        <h2 className="font-semibold">Fuentes, consultadas el {p.fecha ?? FECHA_PROBLEMAS}</h2>
        <ol className="space-y-1">
          {p.fuentes.map((x) => (
            <li key={x.n} id={`fuente-${x.n}`} className="scroll-mt-24">
              {x.n}. {x.texto}{" "}
              {x.urls.map((u, i) => (
                <a key={u} href={u} target="_blank" rel="noopener nofollow" className="mr-2 text-verde-boton hover:underline">{x.urls.length > 1 ? `Ver ${i + 1}` : "Ver"}</a>
              ))}
            </li>
          ))}
        </ol>
        <p>Chollo Voltio no es una web oficial de {f.nombre.split(" ")[0]}. Para saber si tu coche está incluido, manda lo que diga su bastidor.</p>
      </section>
    </main>
  );
}

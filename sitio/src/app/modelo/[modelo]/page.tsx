import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { CATEGORIAS, formatoEuros, MODELOS_WEB, jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ListaGuias } from "@/components/ListaGuias";
import { Migas } from "@/components/Migas";
import { TiraChollos } from "@/components/TiraChollos";
import { CHOLLOS, chollosSoloDeModelo, primeros, resumen, TEXTO_REVISION } from "@/datos/chollos";
import { rutaCargador } from "@/lib/cargador";
import { CargaDelModelo } from "@/components/CargaDelModelo";
import { A_MEDIDA, HUBS } from "@/lib/contenido";
import { GUIAS, guiasMejores } from "@/lib/guias";
import { FICHA_POR_ID, FICHAS_TOP } from "@/lib/fichas";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;

/** Universales que se recomiendan en todas las páginas de modelo. */
const UNIVERSALES = [
  { titulo: "Cable Tipo 2 para cargar fuera de casa", categoria: "carga" },
  { titulo: "Baliza V16 conectada", categoria: "emergencia" },
  { titulo: "Inflador de neumáticos", categoria: "infladores" },
  { titulo: "Soporte de móvil", categoria: "soportes" },
] as const;

export function generateStaticParams() {
  return MODELOS_WEB.map((m) => ({ modelo: m.id }));
}

export async function generateMetadata({ params }: PageProps<"/modelo/[modelo]">): Promise<Metadata> {
  const { modelo } = await params;
  const hub = HUBS[modelo];
  if (!hub) return {};
  const n = chollosSoloDeModelo(modelo).length;
  return metaPagina({
    titulo: `Accesorios ${hub.nombre}: alfombrillas, pantalla y maletero`,
    descripcion: `${n} accesorios para el ${hub.completo} con el precio de Amazon.es revisado cada día: alfombrillas, maletero, consola, pantalla, cable Tipo 2 y más.`,
    ruta: `/modelo/${modelo}`,
  });
}

export default async function PaginaModelo({ params }: PageProps<"/modelo/[modelo]">) {
  const { modelo } = await params;
  const hub = HUBS[modelo];
  if (!hub || !MODELOS_WEB.some((m) => m.id === modelo)) notFound();
  const propios = chollosSoloDeModelo(modelo);
  const r = resumen(propios);
  const ruta = `/modelo/${modelo}`;
  const secciones = A_MEDIDA.map((id) => ({ c: CATEGORIAS.find((x) => x.id === id)!, lista: propios.filter((p) => p.categoria === id) })).filter((s) => s.lista.length > 0);
  const otros = propios.filter((p) => !(A_MEDIDA as readonly string[]).includes(p.categoria));
  const universales = UNIVERSALES.map((u) => ({ ...u, lista: primeros(CHOLLOS.filter((c) => !c.modelos && c.categoria === u.categoria), 6) })).filter((u) => u.lista.length > 0);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: hub.nombre, ruta }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}${ruta}`,
          nombre: `Accesorios para ${hub.completo}`,
          descripcion: `Accesorios compatibles con el ${hub.completo}, con precio de Amazon.es revisado cada día.`,
          elementos: primeros(propios, 24).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Accesorios para {hub.completo}</h1>
        {hub.parrafos.map((p) => (
          <p key={p.slice(0, 30)} className="text-texto-suave">
            {p}
          </p>
        ))}
        {FICHA_POR_ID.has(modelo) && (
          <Link href={`/coches/${modelo}`} className="w-fit font-medium text-verde-boton hover:underline">
            Maletero, medidas y autonomía real del {hub.nombre} →
          </Link>
        )}
        {propios.length > 0 && (
          <p>
            Hoy hay <strong>{r.total}</strong> accesorios a medida del {hub.nombre}, desde <strong>{formatoEuros(r.minimo)}</strong> hasta{" "}
            <strong>{formatoEuros(r.maximo)}</strong> en Amazon.es. Precios revisados el {TEXTO_REVISION}.
          </p>
        )}
      </section>

      {secciones.length > 0 && (
        <nav aria-label={`Categorías para ${hub.nombre}`} className="flex flex-wrap gap-2">
          {secciones.map((s) => (
            <Link key={s.c.id} href={s.lista.length >= 3 ? `/modelo/${modelo}/${s.c.id}` : `#${s.c.id}`} className="rounded-full border border-borde bg-superficie px-4 py-1.5 text-sm hover:border-verde-boton">
              {s.c.nombre} ({s.lista.length})
            </Link>
          ))}
        </nav>
      )}

      {secciones.map((s) => (
        <div key={s.c.id} id={s.c.id} className="flex scroll-mt-4 flex-col gap-2">
          <TiraChollos titulo={`${s.c.nombre} para ${hub.nombre}`} etiqueta={`${s.c.nombre} para ${hub.nombre}`} lista={primeros(s.lista, 6)} />
          {s.lista.length >= 3 && (
            <Link href={`/modelo/${modelo}/${s.c.id}`} className="w-fit text-sm font-medium text-verde-boton hover:underline">
              Ver las {s.lista.length} opciones de {s.c.nombre.toLowerCase()} para {hub.nombre} →
            </Link>
          )}
        </div>
      ))}
      {otros.length > 0 && <TiraChollos titulo={`Más accesorios para ${hub.nombre}`} etiqueta={`Más para ${hub.nombre}`} lista={otros} />}

      <CargaDelModelo modelo={modelo} nombre={hub.nombre} />
      {FICHAS_TOP.some((f) => f.id === modelo) && <Link href={rutaCargador(modelo)} className="w-fit font-medium text-verde-boton hover:underline">Qué cargador y qué cable necesita el {hub.nombre} →</Link>}

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Universales que también valen para tu {hub.nombre}</h2>
        {universales.map((u) => (
          <TiraChollos key={u.categoria} titulo={u.titulo} etiqueta={u.titulo} lista={u.lista} />
        ))}
      </section>

      <ListaGuias titulo={`Guías para tu ${hub.nombre}`} guias={[...new Set([...GUIAS.filter((g) => g.version === modelo), ...guiasMejores()])].slice(0, 6)} />
      <AvisoTelegram pos="modelo" />
      <Faq preguntas={hub.preguntas} />
    </main>
  );
}

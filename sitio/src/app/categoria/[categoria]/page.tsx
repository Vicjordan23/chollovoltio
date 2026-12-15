import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIAS, jsonLdColeccion, nombreCategoria, type IdCategoria } from "@/core";
import { Faq } from "@/components/Faq";
import { ListaGuias } from "@/components/ListaGuias";
import { Filtros } from "@/components/Filtros";
import { Paginacion } from "@/components/Paginacion";
import { Rejilla } from "@/components/Rejilla";
import { chollosDeCategoria, chollosSoloDeModelo, pagina, primeros, totalPaginas } from "@/datos/chollos";
import Link from "next/link";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { CONSEJOS_CATEGORIA, HUBS } from "@/lib/contenido";
import { guiasDeCategoria } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

/** Preguntas propias de algunas categorías. */
const PREGUNTAS_CATEGORIA: Partial<Record<IdCategoria, { pregunta: string; respuesta: string }[]>> = {
  alfombrillas: [
    { pregunta: "¿Valen las alfombrillas de otro modelo?", respuesta: "No conviene: cada modelo tiene un suelo, unos anclajes y una posición de pedales distintos. Elige siempre las de tu modelo y años." },
    { pregunta: "¿Es mejor TPE, goma o moqueta?", respuesta: "El TPE y la goma se lavan en segundos y retienen agua y barro; la moqueta queda más bonita pero se ensucia antes." },
  ],
  carga: [
    { pregunta: "¿Qué cable necesito para un poste público?", respuesta: "Un cable Tipo 2 a Tipo 2 para los postes de alterna que no llevan manguera. Los cargadores rápidos ya llevan su propio cable." },
    { pregunta: "¿Un cable de más kW carga más rápido?", respuesta: "No por sí solo: manda lo que admite tu coche en alterna y lo que da el poste o tu instalación." },
  ],
  emergencia: [
    { pregunta: "¿Es obligatoria la baliza V16?", respuesta: "Desde el 1 de enero de 2026, en España la V16 conectada sustituye a los triángulos de emergencia." },
  ],
};

/** Títulos propios para buscadores. */
const TITULOS: Partial<Record<IdCategoria, string>> = {
  carga: "Cable Tipo 2 y cargador portátil para coche eléctrico en oferta",
  emergencia: "Baliza V16 conectada homologada: precios y ofertas",
  alfombrillas: "Alfombrillas a medida para coche eléctrico en oferta",
  infladores: "Inflador de neumáticos portátil en oferta",
};

// Solo existen las rutas generadas en el build; el resto da 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIAS.filter((c) => chollosDeCategoria(c.id).length > 0).map((c) => ({ categoria: c.id }));
}

function valida(id: string): IdCategoria | null {
  return CATEGORIAS.some((c) => c.id === id) ? (id as IdCategoria) : null;
}

export async function generateMetadata({ params }: PageProps<"/categoria/[categoria]">): Promise<Metadata> {
  const id = valida((await params).categoria);
  if (!id) return {};
  const n = chollosDeCategoria(id).length;
  const titulo = TITULOS[id] ?? `${nombreCategoria(id)} para coche eléctrico en oferta`;
  const descripcion = `${n.toLocaleString("es-ES")} productos de ${nombreCategoria(id).toLowerCase()} para coche eléctrico en Amazon.es, con el precio revisado cada día.`;
  return metaPagina({ titulo, descripcion, ruta: `/categoria/${id}` });
}

export default async function PaginaCategoria({ params }: PageProps<"/categoria/[categoria]">) {
  const id = valida((await params).categoria);
  if (!id) notFound();
  const lista = chollosDeCategoria(id);
  const guias = guiasDeCategoria(id);
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: nombreCategoria(id), ruta: `/categoria/${id}` }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/categoria/${id}`,
          nombre: `${nombreCategoria(id)} para coche eléctrico`,
          descripcion: `Chollos de ${nombreCategoria(id).toLowerCase()} para coche eléctrico.`,
          elementos: primeros(lista, 24).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <h1 className="text-2xl font-semibold sm:text-3xl">{nombreCategoria(id)} para tu eléctrico</h1>
      {/* En el móvil el texto va debajo de los productos (max-sm:order), sin cambiar el orden del HTML. */}
      <section className="flex flex-col gap-3 max-sm:order-1">
        <p className="text-texto-suave">
          {lista.length.toLocaleString("es-ES")} productos de {nombreCategoria(id).toLowerCase()} con el precio de Amazon.es revisado cada día.
        </p>
        <p className="max-w-3xl text-texto-suave">{CONSEJOS_CATEGORIA[id]}</p>
        <p className="max-w-3xl text-texto-suave">
          Por modelo:{" "}
          {Object.values(HUBS)
            .filter((h) => chollosSoloDeModelo(h.modelo).filter((c) => c.categoria === id).length >= 3)
            .map((h, i) => (
              <span key={h.modelo}>
                {i > 0 && " · "}
                <Link href={`/modelo/${h.modelo}/${id}`} className="font-medium text-verde-boton hover:underline">
                  {nombreCategoria(id)} para {h.nombre}
                </Link>
              </span>
            ))}
        </p>
      </section>
      <Filtros filtro={{ categoria: id }} />
      <Rejilla chollos={pagina(lista, 1)} prioridad={3} />
      <Paginacion actual={1} total={totalPaginas(lista)} base={`/categoria/${id}`} prefijo={`/categoria/${id}`} />
      <AvisoTelegram />
      <div className="flex flex-col gap-5 max-sm:order-2">
        <ListaGuias titulo="Guías para elegir bien" guias={guias} />
        {PREGUNTAS_CATEGORIA[id] && <Faq preguntas={PREGUNTAS_CATEGORIA[id]!} />}
      </div>
    </main>
  );
}

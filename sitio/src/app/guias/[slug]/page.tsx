import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { CATEGORIAS, formatoEuros, jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { Comparativa } from "@/components/Comparativa";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { PortadaGuia } from "@/components/PortadaGuia";
import { Volver } from "@/components/Volver";
import { COMPARATIVAS } from "@/lib/comparativas";
import { GUIAS_CATEGORIA } from "@/lib/guias-categoria";
import { TiraChollos } from "@/components/TiraChollos";
import { CHOLLOS, chollosDeVersion, primeros, resumen, TEXTO_REVISION, ULTIMA_REVISION } from "@/datos/chollos";
import { listaDelBloque, MIN_BLOQUE, portadaDe, seleccion } from "@/lib/guias-fotos";
import { CONSEJOS_CATEGORIA, HUBS } from "@/lib/contenido";
import { hayPaginaDeModelo } from "@/lib/enlaces";
import { GUIA_POR_SLUG, GUIAS, guiasRelacionadas, type BloqueGuia, type Guia } from "@/lib/guias";
import { lecturasDe } from "@/lib/lecturas";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }));
}

function enlaceDelBloque(b: BloqueGuia, total: number): { href: string; texto: string } | null {
  const nombre = CATEGORIAS.find((c) => c.id === b.categoria)?.nombre.toLowerCase();
  if (b.version && b.categoria && hayPaginaDeModelo(b.version, b.categoria)) return { href: `/modelo/${b.version}/${b.categoria}`, texto: `Ver las ${total} opciones de ${nombre}` };
  if (b.categoria) return { href: `/categoria/${b.categoria}`, texto: `Ver todas las opciones de ${nombre}` };
  if (b.version && HUBS[b.version]) return { href: `/modelo/${b.version}`, texto: "Ver todos los accesorios" };
  return null;
}

export async function generateMetadata({ params }: PageProps<"/guias/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIA_POR_SLUG.get(slug);
  if (!g) return {};
  return metaPagina({ titulo: g.titulo, descripcion: g.descripcion, ruta: `/guias/${g.slug}`, imagen: portadaDe(g.slug)[0]?.foto });
}

function JsonLdArticulo({ g }: { g: Guia }) {
  return (
    <JsonLd
      datos={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: g.h1,
        description: g.descripcion,
        inLanguage: "es-ES",
        image: portadaDe(g.slug).slice(0, 3).map((x) => x.foto),
        ...(g.publicar ? { datePublished: g.publicar } : {}),
        dateModified: ULTIMA_REVISION,
        mainEntityOfPage: `${SITIO}/guias/${g.slug}`,
        author: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
        publisher: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
      }}
    />
  );
}

export default async function PaginaGuia({ params }: PageProps<"/guias/[slug]">) {
  const { slug } = await params;
  const g = GUIA_POR_SLUG.get(slug);
  if (!g) notFound();

  const candidatos = g.bloques
    .map((b) => ({ b, total: listaDelBloque(b).length, lista: seleccion(b) }))
    .filter((x) => x.lista.length > 0);
  // Se piden al menos MIN_BLOQUE por bloque; si ninguno llega, se enseña lo que haya (mejor uno que la guía vacía).
  const completos = candidatos.filter((x) => x.lista.length >= MIN_BLOQUE);
  const bloques = completos.length > 0 ? completos : candidatos;
  const base = g.version ? chollosDeVersion(g.version) : bloques[0] ? listaDelBloque(bloques[0].b) : CHOLLOS;
  const r = resumen(base);
  const hub = g.version ? HUBS[g.version] : undefined;
  const lecturas = lecturasDe(`/guias/${g.slug}`, g.lecturas);
  const otras = guiasRelacionadas(g).filter((o) => !lecturas.some((l) => l.ruta === `/guias/${o.slug}`));
  const suCategoria = CATEGORIAS.find((c) => c.id === g.bloques[0]?.categoria);
  const categorias = COMPARATIVAS.filter((c) => GUIAS_CATEGORIA[c.id]?.guias.includes(g.slug));

  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Guías de compra", ruta: "/guias" }, { nombre: g.h1, ruta: `/guias/${g.slug}` }]} />
      <Volver />
      <JsonLdArticulo g={g} />
      {bloques.length > 0 && (
        <JsonLd
          datos={jsonLdColeccion({
            url: `${SITIO}/guias/${g.slug}`,
            nombre: g.h1,
            descripcion: g.descripcion,
            elementos: bloques.flatMap((x) => primeros(x.lista, 3)).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
          })}
        />
      )}

      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">{g.h1}</h1>
        <PortadaGuia slug={g.slug} className="h-44 sm:h-64" prioridad />
        {g.intro.map((p) => (
          <p key={p.slice(0, 30)} className="text-texto-suave">
            {p}
          </p>
        ))}
        {g.aviso && <p className="rounded-lg border border-current/20 p-3 text-sm font-medium">{g.aviso}</p>}
        {g.destacada && (
          <Link href={`/guias/${g.destacada.slug}`} className="w-fit font-medium text-verde-boton hover:underline">
            {g.destacada.texto} →
          </Link>
        )}
        {bloques.length > 0 && (
          <p>
            En el catálogo hay ahora <strong>{r.total.toLocaleString("es-ES")}</strong> productos relacionados, desde{" "}
            <strong>{formatoEuros(r.minimo)}</strong> hasta <strong>{formatoEuros(r.maximo)}</strong> en Amazon.es. Precios revisados el{" "}
            {TEXTO_REVISION}.
          </p>
        )}
      </section>

      <AvisoTelegram pos="guia-arriba" texto="¿Prefieres que los accesorios para tu eléctrico te lleguen al móvil?" />

      {g.comparativa && <Comparativa datos={g.comparativa} />}

      <section className="flex ancho-texto flex-col gap-2">
        <h2 className="text-2xl font-semibold">{g.tituloLista ?? "Qué mirar antes de comprar"}</h2>
        <ul className="list-disc space-y-1 pl-5 text-texto-suave">
          {g.comoElegir.map((t) => (
            <li key={t.slice(0, 30)}>{t}</li>
          ))}
        </ul>
      </section>

      {bloques.map(({ b, total, lista }) => {
        const enlace = enlaceDelBloque(b, total);
        const consejo = b.texto ?? (b.categoria ? CONSEJOS_CATEGORIA[b.categoria] : undefined);
        return (
          <div key={b.titulo} className="flex flex-col gap-2">
            <TiraChollos titulo={b.titulo} etiqueta={b.titulo} lista={lista} />
            {consejo && <p className="ancho-texto text-sm text-texto-suave">{consejo}</p>}
            {enlace && (
              <Link href={enlace.href} className="w-fit text-sm font-medium text-verde-boton hover:underline">
                {enlace.texto} →
              </Link>
            )}
          </div>
        );
      })}

      {g.fuentes && (
        <section className="flex ancho-texto flex-col gap-2 text-texto-suave">
          <h2 className="text-2xl font-semibold text-texto">Fuentes oficiales</h2>
          <ul className="list-disc space-y-1 pl-5">
            {g.fuentes.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-medium text-verde-boton hover:underline">
                  {f.texto}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex ancho-texto flex-col gap-2 text-texto-suave">
        <h2 className="text-2xl font-semibold text-texto">Sigue leyendo</h2>
        <ul className="list-disc space-y-1 pl-5">
          {lecturas.map((l) => (
            <li key={l.ruta}>
              <Link href={l.ruta} className="font-medium text-verde-boton hover:underline">
                {l.titulo}
              </Link>
            </li>
          ))}
          {suCategoria && (
            <li>
              <Link href={`/categoria/${suCategoria.id}`} className="font-medium text-verde-boton hover:underline">
                Todos los productos de {suCategoria.nombre.toLowerCase()} con precio de hoy
              </Link>
            </li>
          )}
          {categorias.map((c) => (
            <li key={c.id}>
              <Link href={`/comparativas/${c.id}`} className="font-medium text-verde-boton hover:underline">
                {c.nombre}: guía, instalación y comparativa
              </Link>
            </li>
          ))}
          {hub && (
            <li>
              <Link href={`/modelo/${hub.modelo}`} className="font-medium text-verde-boton hover:underline">
                Todos los accesorios para {hub.completo}
              </Link>
            </li>
          )}
          <li>
            <Link href="/chollos-esta-semana" className="font-medium text-verde-boton hover:underline">
              Chollos de esta semana
            </Link>
          </li>
          {otras.map((o) => (
            <li key={o.slug}>
              <Link href={`/guias/${o.slug}`} className="font-medium text-verde-boton hover:underline">
                {o.h1}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AvisoTelegram pos="guia-final" />

      <Faq preguntas={g.preguntas} />
      <Volver />
    </main>
  );
}

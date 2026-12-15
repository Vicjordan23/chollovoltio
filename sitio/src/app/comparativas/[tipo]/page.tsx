import { BotonCesta } from "@/components/BotonCesta";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fotoConAncho, formatoEuros, TIENDAS } from "@/core";
import { Faq } from "@/components/Faq";
import { Migas } from "@/components/Migas";
import { Volver } from "@/components/Volver";
import { JsonLd } from "@/components/JsonLd";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { formatoFecha, ULTIMA_REVISION } from "@/datos/chollos";
import { COMPARATIVAS, comparados, comparativaPorId, type Comparado } from "@/lib/comparativas";
import { GUIA_POR_SLUG } from "@/lib/guias";
import { GUIAS_CATEGORIA, type GuiaCategoria } from "@/lib/guias-categoria";
import { atributosSalida } from "@/lib/salida";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;
export const generateStaticParams = () => COMPARATIVAS.map((c) => ({ tipo: c.id }));

export async function generateMetadata({ params }: PageProps<"/comparativas/[tipo]">): Promise<Metadata> {
  const c = comparativaPorId((await params).tipo);
  if (!c) return {};
  const g = GUIAS_CATEGORIA[c.id];
  return metaPagina({
    titulo: g?.titulo ?? `${c.nombre} para coche eléctrico: comparativa y precios`,
    descripcion: g?.descripcion ?? `Comparativa de ${c.nombre.toLowerCase()} para coche eléctrico: precios actualizados de Amazon.es.`,
    ruta: `/comparativas/${c.id}`,
  });
}

const BOTON = "rounded-full px-5 py-2.5 text-center font-bold";

function Cambio({ x }: { x: Comparado }) {
  if (!x.cambio) return <span className="text-sm text-texto-suave">Sin cambios recientes</span>;
  const baja = x.cambio.diferencia < 0;
  return (
    <span className={`text-sm font-semibold ${baja ? "text-verde" : "text-ambar"}`}>
      {baja ? "▼ Ha bajado" : "▲ Ha subido"} {formatoEuros(Math.abs(x.cambio.diferencia))} ({x.cambio.porcentaje} %)
    </span>
  );
}

function Producto({ x, n }: { x: Comparado; n: number }) {
  const c = x.chollo;
  const t = TIENDAS[c.tienda];
  const descuento = Math.round((1 - x.final / c.precioTienda) * 100);
  return (
    <article id={`p${n}`} className="grid gap-4 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 sm:grid-cols-[180px_1fr] xl:grid-cols-[210px_1fr_230px]">
      <div className="flex flex-col gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fotoConAncho(c.foto, 440)} alt={c.titulo} loading={n > 1 ? "lazy" : "eager"} className="aspect-square w-full rounded-xl bg-white object-contain p-2" />
        <div className="flex flex-wrap gap-1">
          {x.etiquetas.map((e) => (
            <span key={e} className="rounded-full bg-verde px-2.5 py-0.5 text-xs font-bold text-black">{e}</span>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-texto-suave">{n}. {t.nombre} · {c.modelos || "Universal"}</p>
        <h2 className="line-clamp-3 text-lg font-semibold normal-case tracking-normal">
          <Link href={`/chollo/${c.slug}`} className="hover:underline">{c.titulo}</Link>
        </h2>
        {x.resumen && <p className="text-sm text-texto-suave">{x.resumen}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <ul className="flex flex-col gap-1 text-sm">
            {x.pros.map((p) => (
              <li key={p} className="flex gap-2"><span className="font-bold text-verde">✓</span>{p}</li>
            ))}
          </ul>
          <ul className="flex flex-col gap-1 text-sm">
            {x.contras.map((p) => (
              <li key={p} className="flex gap-2"><span className="font-bold text-verde-boton">✕</span>{p}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2 xl:col-span-1">
        <p className="text-3xl font-semibold">{formatoEuros(x.final)}</p>
        {descuento > 0 && (
          <p className="text-sm">
            <s className="text-texto-suave">{formatoEuros(c.precioTienda)}</s> <strong className="text-verde">−{descuento} %</strong>
          </p>
        )}
        <Cambio x={x} />
        {t.codigo && (
          <p className="rounded-lg border border-dashed border-verde-boton px-3 py-2 text-sm">
            Código <strong className="select-all">{t.codigo}</strong>
          </p>
        )}
        {x.comprar && (
          <a href={x.comprar} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(c.slug, c.titulo, c.tienda)} className={`${BOTON} bg-verde-boton text-white hover:bg-verde-boton-hover`}>
            Comprar en {t.nombre}
          </a>
        )}
        {x.cesta && (
          <a href={x.cesta} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(c.slug, c.titulo, c.tienda, true)} className={`${BOTON} bg-[#FFA41C] text-black hover:bg-[#FA8900]`}>
            Añadir a la cesta
          </a>
        )}
        <p className="text-xs text-texto-suave">Precio del {formatoFecha(c.fecha)}; puede variar.</p>
      </div>
    </article>
  );
}

const H2 = "scroll-mt-4 text-2xl font-semibold";

function Parrafos({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <h2 id={id} className={H2}>{titulo}</h2>
      {children}
    </section>
  );
}

/** Enlaces a categorías y guías relacionadas: reparten visitas y autoridad entre páginas. */
function Relacionado({ g }: { g: GuiaCategoria }) {
  const categorias = g.relacionadas.flatMap((id) => comparativaPorId(id) ?? []);
  const guias = g.guias.flatMap((s) => GUIA_POR_SLUG.get(s) ?? []);
  return (
    <nav aria-label="También te puede interesar" className="flex flex-col gap-3">
      <h2 className={H2}>También te puede interesar</h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {categorias.map((r) => (
          <li key={r.id}>
            <Link href={`/comparativas/${r.id}`} className="flex h-full flex-col gap-1 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
              <span className="font-semibold">{r.icono} {r.nombre}</span>
              <span className="line-clamp-2 text-sm text-texto-suave">{r.intro}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-1">
        {guias.map((x) => (
          <li key={x.slug}>
            <Link href={`/guias/${x.slug}`} className="font-medium text-verde-boton hover:underline">{x.h1} →</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default async function PaginaComparativa({ params }: PageProps<"/comparativas/[tipo]">) {
  const c = comparativaPorId((await params).tipo);
  if (!c) notFound();
  const lista = comparados(c);
  const g = GUIAS_CATEGORIA[c.id];
  const secciones = [
    ["que-es", "Qué es y para qué sirve"],
    ["comparativa", "Comparativa y precios"],
    ["instalacion", "Cómo se instala"],
    ["comprar", "Qué mirar al comprar"],
    ["preguntas", "Preguntas"],
  ];
  return (
    <main className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col gap-5 px-4 py-6">
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${c.nombre} para coche eléctrico`,
          itemListElement: lista.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.chollo.titulo, url: `${SITIO}/chollo/${x.chollo.slug}` })),
        }}
      />
      {g && (
        <JsonLd
          datos={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: g.titulo,
            description: g.descripcion,
            inLanguage: "es-ES",
            dateModified: ULTIMA_REVISION,
            mainEntityOfPage: `${SITIO}/comparativas/${c.id}`,
            author: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
            publisher: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
          }}
        />
      )}
      <Migas migas={[{ nombre: "Comparativas", ruta: "/comparativas" }, { nombre: c.nombre, ruta: `/comparativas/${c.id}` }]} />
      <Volver />
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{c.icono} {c.nombre}: guía y comparativa</h1>
        <p className="max-w-3xl text-texto-suave">{c.intro}</p>
      </header>

      {g && (
        <>
          <nav aria-label="En esta página" className="flex flex-wrap gap-2 text-sm">
            {secciones.map(([id, t]) => (
              <a key={id} href={`#${id}`} className="rounded-full border border-borde px-3 py-1 hover:border-verde-boton">{t}</a>
            ))}
          </nav>
          <Parrafos id="que-es" titulo={`Qué es y para qué sirve`}>
            {g.queEs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <ul className="list-disc pl-5">
              {g.paraQue.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Parrafos>
        </>
      )}

      <h2 id="comparativa" className={H2}>Comparativa de {c.nombre.toLowerCase()} y precios</h2>

      {lista.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-tarjeta-borde">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-texto-suave">
                <th className="p-3">Producto</th>
                <th className="p-3 text-right">Precio</th>
                <th className="p-3"><span className="sr-only">Comprar</span></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x, i) => (
                <tr key={x.chollo.slug} className="border-t border-tarjeta-borde">
                  <td className="max-w-80 p-3"><a href={`#p${i + 1}`} className="line-clamp-2 hover:underline">{i + 1}. {x.chollo.titulo}</a></td>
                  <td className="whitespace-nowrap p-3 text-right font-bold">{formatoEuros(x.final)}</td>
                  <td className="p-3 text-right">
                    {x.comprar && (
                      <a href={x.comprar} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(x.chollo.slug, x.chollo.titulo, x.chollo.tienda)} className="inline-block whitespace-nowrap rounded-full bg-oferta px-3 py-1.5 font-bold text-white hover:bg-oferta-hover">
                        Ver en Amazon
                      </a>
                    )}
                    <BotonCesta compra={x.comprar} slug={x.chollo.slug} titulo={x.chollo.titulo} className="ml-2 px-3 py-1.5" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {lista.map((x, i) => (
        <Producto key={x.chollo.slug} x={x} n={i + 1} />
      ))}

      {g && (
        <>
          <Parrafos id="instalacion" titulo="Cómo se instala">
            <p><strong>Dificultad:</strong> {g.dificultad}.</p>
            <ol className="flex list-decimal flex-col gap-1 pl-5">
              {g.pasos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            {g.aviso && <p className="rounded-xl border-l-4 border-verde-boton bg-ambar-claro p-3 text-sm">⚠️ {g.aviso}</p>}
          </Parrafos>
          <Parrafos id="comprar" titulo="Compatibilidad y qué mirar al comprar">
            <p>{g.compatibilidad}</p>
            <ul className="list-disc pl-5">
              {g.queMirar.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Parrafos>
          <div id="preguntas" className="max-w-3xl scroll-mt-4">
            <Faq preguntas={g.preguntas} titulo={`Preguntas sobre ${c.nombre.toLowerCase()}`} />
          </div>
          {g.fuentes && (
            <p className="max-w-3xl text-sm text-texto-suave">
              Fuentes consultadas:{" "}
              {g.fuentes.map((f, i) => (
                <span key={f.url}>
                  {i > 0 && " · "}
                  <a href={f.url} target="_blank" rel="noopener" className="underline">{f.texto}</a>
                </span>
              ))}
            </p>
          )}
        </>
      )}

      <section className="flex max-w-3xl flex-col gap-2 text-sm text-texto-suave">
        <h2 className="text-lg font-semibold text-texto">Cómo comparamos</h2>
        <p>
          Todos los productos se venden en Amazon.es y los ordenamos para que haya opciones de distinto precio. No hemos probado los productos: los puntos a favor salen de lo que anuncia cada vendedor en Amazon, y el único contra que
          añadimos es la compatibilidad (si solo vale para un modelo). Amazon no permite copiar su nota.
        </p>
        <p>Los enlaces son de afiliado: Chollo Voltio puede ganar una comisión si compras, sin coste extra para ti. En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos.</p>
      </section>
      {g && <Relacionado g={g} />}
      <Volver />
      <AvisoTelegram />
    </main>
  );
}

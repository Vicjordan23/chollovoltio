import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { aplicarAfiliado, formatoEuros, jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { finalDe, rebajaDe, TEXTO_REVISION, ULTIMA_REVISION, type CholloOficial } from "@/datos/chollos";
import { COMPARATIVAS } from "@/lib/comparativas";
import { casosDe, MINIMO_RANKING, publicables, ranking } from "@/lib/ranking-motor";
import { lecturasDe } from "@/lib/lecturas";
import { RANKING_POR_SLUG, RANKINGS } from "@/lib/rankings";
import { atributosSalida, enlaceSalida } from "@/lib/salida";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

export const dynamicParams = false;

const AÑO = ULTIMA_REVISION.slice(0, 4);

export function generateStaticParams() {
  return publicables(RANKINGS).map((r) => ({ slug: r.slug }));
}

function conAño(t: string) {
  return t.includes(AÑO) ? t : `${t} (${AÑO})`;
}

export async function generateMetadata({ params }: PageProps<"/mejores/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = RANKING_POR_SLUG.get(slug);
  if (!r) return {};
  const lista = ranking(r);
  return metaPagina({
    titulo: conAño(r.titulo.replace(/^(Los|Las) mejores/, `$1 ${lista.length} mejores`)),
    descripcion: r.descripcion,
    ruta: `/mejores/${r.slug}`,
    imagen: lista[0]?.c.foto,
  });
}

function BotonAmazon({ c, grande = false }: { c: CholloOficial; grande?: boolean }) {
  const salida = enlaceSalida(c.slug, aplicarAfiliado(c.enlace), c.enlaceAfiliado);
  if (!salida) return null;
  return (
    <a
      href={salida}
      rel="sponsored nofollow noopener"
      target="_blank"
      {...atributosSalida(c.slug, c.titulo, c.tienda)}
      className={`w-fit rounded-full bg-verde-boton font-semibold hover:bg-verde-boton-hover ${grande ? "px-6 py-2.5" : "px-4 py-1.5 text-sm"}`}
    >
      Ver en Amazon
    </a>
  );
}

export default async function PaginaRanking({ params }: PageProps<"/mejores/[slug]">) {
  const { slug } = await params;
  const r = RANKING_POR_SLUG.get(slug);
  if (!r) notFound();
  const puestos = ranking(r);
  if (puestos.length < MINIMO_RANKING) notFound();
  const casos = casosDe(r, puestos);
  const precios = puestos.map((p) => finalDe(p.c));
  const primero = puestos[0]!;
  const barato = [...puestos].sort((a, b) => finalDe(a.c) - finalDe(b.c))[0]!;
  const comparativa = r.comparativa ? COMPARATIVAS.find((c) => c.id === r.comparativa) : undefined;
  const otros = RANKINGS.filter((x) => x.slug !== r.slug && (x.grupo === r.grupo || (r.relacionados ?? []).includes(x.slug)))
    .filter((x) => ranking(x).length >= MINIMO_RANKING)
    .slice(0, 6);
  const lecturas = lecturasDe(`/mejores/${r.slug}`, r.lecturas, 6, otros.map((o) => `/mejores/${o.slug}`));
  const h1 = r.h1.replace(/^(Los|Las) mejores/, `$1 ${puestos.length} mejores`);

  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-7 px-4 py-6">
      <Migas migas={[{ nombre: "Los mejores", ruta: "/mejores" }, { nombre: r.h1, ruta: `/mejores/${r.slug}` }]} />
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: conAño(h1),
          description: r.descripcion,
          dateModified: ULTIMA_REVISION,
          author: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
          publisher: { "@type": "Organization", name: "Chollo Voltio", url: SITIO },
          mainEntityOfPage: `${SITIO}/mejores/${r.slug}`,
          image: primero.c.foto,
        }}
      />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/mejores/${r.slug}`,
          nombre: h1,
          descripcion: r.descripcion,
          elementos: puestos.map((p) => ({ nombre: p.c.titulo, url: `${SITIO}/chollo/${p.c.slug}` })),
        })}
      />

      {/* Portada */}
      <header className="grid gap-5 rounded-2xl border border-tarjeta-borde bg-tarjeta p-5 sm:p-7 md:grid-cols-[1.4fr_1fr] md:items-center">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{h1}</h1>
          <p className="text-lg text-texto-suave">{r.descripcion}</p>
          <p className="text-sm text-texto-suave">
            Por el equipo de Chollo Voltio · Precios revisados el {TEXTO_REVISION}
          </p>
          <ul className="flex flex-wrap gap-2 text-sm">
            <li className="rounded-full bg-fondo px-3 py-1">🔎 {puestos.length} productos comparados</li>
            <li className="rounded-full bg-fondo px-3 py-1">
              💶 De {formatoEuros(Math.min(...precios))} a {formatoEuros(Math.max(...precios))}
            </li>
            <li className="rounded-full bg-fondo px-3 py-1">🛒 Precios de Amazon.es</li>
          </ul>
        </div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
          <Image src={primero.c.foto} alt={primero.c.titulo} fill priority sizes="(max-width: 768px) 100vw, 40vw" className="object-contain p-4" />
        </div>
      </header>

      {/* Respuesta rápida */}
      <section className="flex ancho-texto flex-col gap-2 rounded-2xl border-l-4 border-verde-boton bg-tarjeta p-5">
        <h2 className="text-xl font-semibold">⚡ Respuesta rápida</h2>
        <p>{r.respuesta}</p>
        <p className="text-texto-suave">
          La ficha más completa de la lista es la del{" "}
          <a href={`#puesto-1`} className="font-medium text-verde-boton hover:underline">
            {primero.c.titulo}
          </a>{" "}
          ({formatoEuros(finalDe(primero.c))})
          {barato.c.slug !== primero.c.slug && (
            <>
              ; si buscas lo más barato, el{" "}
              <a href={`#puesto-${barato.puesto}`} className="font-medium text-verde-boton hover:underline">
                {barato.c.titulo}
              </a>{" "}
              cuesta {formatoEuros(finalDe(barato.c))}
            </>
          )}
          .
        </p>
      </section>

      <section className="flex ancho-texto flex-col gap-3">
        {r.intro.map((p) => (
          <p key={p.slice(0, 40)} className="text-texto-suave">
            {p}
          </p>
        ))}
        <p className="rounded-lg border border-current/20 p-3 text-sm text-texto-suave">
          <strong className="text-texto">Antes de empezar:</strong> esta lista se basa en lo que anuncia cada vendedor en Amazon.es y en el
          precio revisado el {TEXTO_REVISION}. No hemos probado los productos, así que lo que contamos de cada uno va «según la
          ficha», y cuando un dato no aparece lo marcamos como «No consta». El orden premia las fichas que anuncian más de lo que importa en
          este tipo de producto y, a igualdad, las rebajas reales y el precio. <Link href="/como-elegimos" className="text-verde-boton hover:underline">Cómo elegimos</Link>.
        </p>
      </section>

      <AvisoTelegram pos="mejores-arriba" texto="¿Prefieres que los accesorios para tu eléctrico te lleguen al móvil?" />

      {/* Cuál elegir según tu caso */}
      {casos.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-semibold">Resumen rápido: cuál elegir según tu caso</h2>
          <div className="overflow-x-auto rounded-xl border border-tarjeta-borde">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-tarjeta text-left">
                <tr>
                  <th className="p-3">Tu caso</th>
                  <th className="p-3">Producto</th>
                  <th className="p-3">Por qué</th>
                  <th className="p-3">Precio</th>
                </tr>
              </thead>
              <tbody>
                {casos.map((k) => (
                  <tr key={k.caso} className="border-t border-tarjeta-borde align-top">
                    <th scope="row" className="p-3 text-left font-semibold">
                      {k.caso}
                    </th>
                    <td className="p-3">
                      <a href={`#puesto-${k.p.puesto}`} className="text-verde-boton hover:underline">
                        {k.p.c.titulo}
                      </a>
                    </td>
                    <td className="p-3 text-texto-suave">{k.porque}</td>
                    <td className="p-3 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        <strong>{formatoEuros(finalDe(k.p.c))}</strong>
                        <BotonAmazon c={k.p.c} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Comparativa */}
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Comparativa de los {puestos.length}</h2>
        <div className="overflow-x-auto rounded-xl border border-tarjeta-borde">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-tarjeta text-left">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Producto</th>
                {r.datos.map((d) => (
                  <th key={d.etiqueta} className="p-3">
                    {d.etiqueta}
                  </th>
                ))}
                <th className="p-3">Precio hoy</th>
              </tr>
            </thead>
            <tbody>
              {puestos.map((p) => (
                <tr key={p.c.slug} className="border-t border-tarjeta-borde align-top">
                  <td className="p-3 font-semibold">{p.puesto}</td>
                  <td className="min-w-48 p-3">
                    <a href={`#puesto-${p.puesto}`} className="text-verde-boton hover:underline">
                      {p.c.titulo}
                    </a>
                  </td>
                  {p.datos.map((v, i) => (
                    <td key={r.datos[i]!.etiqueta} className={`p-3 ${v === "No consta" ? "text-texto-suave" : ""}`}>
                      {v}
                    </td>
                  ))}
                  <td className="p-3 whitespace-nowrap font-semibold">{formatoEuros(finalDe(p.c))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Qué mirar */}
      <section className="flex ancho-texto flex-col gap-2">
        <h2 className="text-2xl font-semibold">Qué mirar antes de comprar</h2>
        <ul className="list-disc space-y-1 pl-5 text-texto-suave">
          {r.queMirar.map((t) => (
            <li key={t.slice(0, 30)}>{t}</li>
          ))}
        </ul>
      </section>

      {/* Uno a uno */}
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Los {puestos.length}, uno a uno</h2>
        {puestos.map((p) => {
          const rebaja = rebajaDe(p.c);
          return (
            <article
              key={p.c.slug}
              id={`puesto-${p.puesto}`}
              className="grid scroll-mt-24 gap-5 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 sm:p-6 md:grid-cols-[260px_1fr]"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
                <Image src={p.c.foto} alt={p.c.titulo} fill sizes="(max-width: 768px) 100vw, 260px" className="object-contain p-3" />
                <span className="absolute left-2 top-2 rounded-full bg-verde-boton px-3 py-0.5 text-sm font-bold">#{p.puesto}</span>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-xl font-semibold leading-snug">
                  {p.puesto}. {p.c.titulo}
                </h3>
                <p className="text-sm text-texto-suave">{p.c.modelos ? `Para ${p.c.modelos}` : "Universal"}</p>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <strong className="text-2xl text-verde">{formatoEuros(finalDe(p.c))}</strong>
                  {rebaja && (
                    <span className="text-sm text-texto-suave">
                      antes <span className="line-through">{formatoEuros(rebaja.antes)}</span> (−{rebaja.pct} %)
                    </span>
                  )}
                </div>
                {p.ficha.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-texto-suave">Lo que destaca la ficha</h4>
                    <ul className="list-disc pl-5 text-texto-suave">
                      {p.ficha.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <h4 className="font-semibold">👍 Lo mejor</h4>
                    <ul className="list-disc pl-5 text-texto-suave">
                      {(p.pros.length > 0 ? p.pros : ["Precio ajustado para lo que anuncia."]).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold">👎 Lo menos bueno</h4>
                    <ul className="list-disc pl-5 text-texto-suave">
                      {p.contras.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <BotonAmazon c={p.c} grande />
                  <Link href={`/chollo/${p.c.slug}`} className="text-sm font-medium text-verde-boton hover:underline">
                    Ficha completa →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Errores */}
      <section className="flex ancho-texto flex-col gap-2">
        <h2 className="text-2xl font-semibold">✅ Errores habituales</h2>
        <ul className="list-disc space-y-1 pl-5 text-texto-suave">
          {r.errores.map((t) => (
            <li key={t.slice(0, 30)}>{t}</li>
          ))}
        </ul>
      </section>

      <AvisoTelegram pos="mejores-final" />

      <div className="ancho-texto">
        <Faq preguntas={r.preguntas} />
      </div>

      <section className="flex ancho-texto flex-col gap-2 text-texto-suave">
        <h2 className="text-2xl font-semibold text-texto">Sigue leyendo</h2>
        <ul className="list-disc space-y-1 pl-5">
          {comparativa && (
            <li>
              <Link href={`/comparativas/${comparativa.id}`} className="font-medium text-verde-boton hover:underline">
                Comparativa completa: {comparativa.nombre}
              </Link>
            </li>
          )}
          {lecturas.map((l) => (
            <li key={l.ruta}>
              <Link href={l.ruta} className="font-medium text-verde-boton hover:underline">
                {l.titulo}
              </Link>
            </li>
          ))}
          {otros.map((o) => (
            <li key={o.slug}>
              <Link href={`/mejores/${o.slug}`} className="font-medium text-verde-boton hover:underline">
                {o.h1}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/mejores" className="font-medium text-verde-boton hover:underline">
              Todos los artículos «Los mejores»
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}

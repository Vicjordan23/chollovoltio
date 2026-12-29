import { BotonCesta } from "@/components/BotonCesta";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Enlace";
import { notFound } from "next/navigation";
import { acortarSinPuntos, aplicarAfiliado, esUniversal, formatoEuros, jsonLdMigas, modelosDe, nombreCategoria, nombreModelo, porcentajeAhorro, precioFinal, TIENDAS } from "@/core";
import { CompartirFicha, CopiarCodigo } from "@/components/AccionesChollo";
import { AvisoPrecio } from "@/components/AvisoPrecio";
import { ofertaDe } from "@/lib/ofertas";
import { AvisoTelegram, BotonTelegram } from "@/components/AvisoTelegram";
import { bajadaDe, urgenciaDe, CHOLLOS, cholloPorSlug, chollosDeCategoria, formatoFecha, formatoRevision, type CholloOficial } from "@/datos/chollos";
import { fichaIndexable, textoDe, textoPropio } from "@/datos/textos";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { HUBS } from "@/lib/contenido";
import { atributosSalida, enlaceSalida } from "@/lib/salida";
import { urlCestaAmazon } from "@/lib/amazon";
import { IconoCesta } from "@/components/TarjetaChollo";
import { CuentaAtrasPrecios } from "@/components/CuentaAtrasPrecios";
import { AvisoUrgencia } from "@/components/AvisoUrgencia";
import { EtiquetasModelo } from "@/components/EtiquetasModelo";
import { SITIO } from "@/lib/sitio";
import { acortar, congelada, metaPagina } from "@/lib/seo";
import { frasesQueCaben, nombreLimpio, titulosDeFichas, type Pistas } from "@/lib/titulo-ficha";
import { TiraChollos } from "@/components/TiraChollos";
import { hayPaginaDeModelo } from "@/lib/enlaces";
import { ListaGuias } from "@/components/ListaGuias";
import { guiasDeProducto } from "@/lib/guias";
import { comparativaPorId } from "@/lib/comparativas";
import { marcaDe } from "@/lib/marca";
import { FichaRetirada } from "@/components/FichaRetirada";
import { retiradoPorSlug, RETIRADOS } from "@/datos/retirados";

/**
 * Seis productos de la misma categoría: primero los compatibles, recorriendo la lista desde la ficha actual.
 * El último hueco es siempre el siguiente de la lista, para que todas las fichas indexables reciban enlaces.
 */
function relacionadosDe(c: CholloOficial): CholloOficial[] {
  const lista = chollosDeCategoria(c.categoria);
  const desde = lista.findIndex((x) => x.slug === c.slug);
  const circular = [...lista.slice(desde + 1), ...lista.slice(0, desde)];
  const indexables = circular.filter(fichaIndexable);
  const base = indexables.length >= 6 ? indexables : circular;
  const suyos = modelosDe(c.modelos);
  const compatibles = base.filter((x) => modelosDe(x.modelos).some((m) => suyos.includes(m)));
  const elegidos = compatibles.filter((x) => x !== base[0]).slice(0, 5);
  const resto = base.filter((x) => !elegidos.includes(x));
  return [...elegidos, ...resto.slice(0, 6 - elegidos.length)];
}

/** Título de las fichas que Google ya enseñaba (ver `congelada`). Títulos cortos repetidos entre fichas: esas añaden su modelo de fabricante (o su referencia) para no competir entre sí. */
const VECES = CHOLLOS.reduce((m, c) => {
  const t = acortarSinPuntos(c.titulo, 48).toLowerCase();
  return m.set(t, (m.get(t) ?? 0) + 1);
}, new Map<string, number>());

function tituloUnico(c: CholloOficial): string {
  const corto = acortarSinPuntos(c.titulo, 48);
  if ((VECES.get(corto.toLowerCase()) ?? 0) < 2) return corto;
  return `${acortarSinPuntos(c.titulo, 34)} (${c.id})`;
}

/** Título de las demás fichas: el nombre del producto entero, sin precio. */
const PISTAS: Pistas = {
  alfombrillas: [/alfombr|bandeja|moqueta|esterilla/i, "alfombrillas"],
  fundas: [/funda|asiento/i, "fundas de asiento"],
  pantalla: [/protector|pantalla|cristal/i, "protector de pantalla"],
  parasoles: [/parasol|sombrilla/i, "parasol"],
};
const TITULOS = titulosDeFichas(CHOLLOS, PISTAS, ": precio y compatibilidad");

// Solo existen las rutas generadas en el build; el resto da 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return [...CHOLLOS, ...RETIRADOS].map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/chollo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = cholloPorSlug(slug);
  if (!c) {
    const r = retiradoPorSlug(slug);
    if (!r) return {};
    return metaPagina({
      titulo: `${acortarSinPuntos(r.titulo, 40)}: ya no disponible, alternativas`,
      descripcion: acortar(`${acortar(r.titulo, 70)} ya no está disponible. Mira alternativas parecidas para tu coche eléctrico con el precio final calculado.`, 158),
      ruta: `/chollo/${r.slug}`,
      imagen: r.foto,
      noindex: !r.conservar,
    });
  }
  const t = TIENDAS[c.tienda];
  const final = precioFinal(c.precioTienda, c.tienda);
  const precio = formatoEuros(final);
  const ahorro = porcentajeAhorro(final, c.precioTienda);
  const ruta = `/chollo/${c.slug}`;
  if (!congelada(ruta)) {
    return metaPagina({
      titulo: TITULOS.get(c.id)!,
      descripcion: frasesQueCaben([
        `${nombreLimpio(c.titulo, 75)}: ${precio}${ahorro > 0 ? ` (-${ahorro} %)` : ""} en ${t.nombre}${t.codigo ? ` con el código ${t.codigo}` : ""}.`,
        c.modelos ? `Para ${nombreLimpio(c.modelos, 60)}.` : "Vale para cualquier coche.",
        TITULOS.get(c.id)!.includes(c.id) ? `Referencia ${c.id}.` : "",
        ["Precio revisado cada día, datos del vendedor y alternativas parecidas.", "Precio revisado cada día."],
      ]),
      ruta,
      imagen: c.foto,
      noindex: !fichaIndexable(c),
      producto: true,
    });
  }
  const titulo = `${tituloUnico(c)} por ${precio}`;
  const descripcion = acortar(
    `${acortar(c.titulo, 70)}: ${precio}${ahorro > 0 ? ` (-${ahorro} %)` : ""} con el precio final ya calculado${t.codigo ? ` usando el código ${t.codigo}` : ""} en ${t.nombre}. ${c.modelos ? `Para ${acortar(c.modelos, 45)}.` : "Vale para cualquier coche."}`,
    158,
  );
  return metaPagina({ titulo, descripcion, ruta: `/chollo/${c.slug}`, imagen: c.foto, noindex: !fichaIndexable(c), producto: true });
}

export default async function FichaChollo({ params }: PageProps<"/chollo/[slug]">) {
  const { slug } = await params;
  const c = cholloPorSlug(slug);
  if (!c) {
    const r = retiradoPorSlug(slug);
    if (!r) notFound();
    return <FichaRetirada r={r} />;
  }
  const t = TIENDAS[c.tienda];
  const final = precioFinal(c.precioTienda, c.tienda);
  const enlace = aplicarAfiliado(c.enlace);
  const salida = enlaceSalida(c.slug, enlace, c.enlaceAfiliado);
  const ahorro = porcentajeAhorro(final, c.precioTienda);
  const bajada = bajadaDe(c);
  const urgencia = urgenciaDe(c);

  const texto = textoDe(c);
  const propio = textoPropio(c.slug);
  const compatibles = esUniversal(c.modelos) ? [] : modelosDe(c.modelos);
  // Datos estructurados de producto: sin valoraciones ni opiniones (regla de Vic: nada inventado).
  const marca = marcaDe(c.tituloCompleto ?? c.titulo);
  const comparativa = c.tipo ? comparativaPorId(c.tipo) : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: c.titulo,
    url: `${SITIO}/chollo/${c.slug}`,
    description: texto.resumen,
    ...(compatibles.length > 0 ? { isAccessoryOrSparePartFor: compatibles.map((m) => ({ "@type": "Product", name: nombreModelo(m) })) } : {}),
    category: nombreCategoria(c.categoria),
    sku: c.id,
    ...(marca ? { brand: { "@type": "Brand", name: marca } } : {}),
    image: (c.fotos?.length ? c.fotos : [c.foto]).slice(0, 5),
    offers: {
      "@type": "Offer",
      price: (final / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      priceValidUntil: new Date(Date.parse(c.fecha) + 14 * 86_400_000).toISOString().slice(0, 10),
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITIO}/chollo/${c.slug}`,
      seller: { "@type": "Organization", name: t.nombre },
    },
  };

  const migas = jsonLdMigas([
    { nombre: "Inicio", url: SITIO },
    { nombre: nombreCategoria(c.categoria), url: `${SITIO}/categoria/${c.categoria}` },
    { nombre: acortar(c.titulo, 80), url: `${SITIO}/chollo/${c.slug}` },
  ]);
  const hubsCompatibles = Object.values(HUBS).filter((h) => compatibles.includes(h.modelo));
  const hubsConCategoria = hubsCompatibles.filter((h) => hayPaginaDeModelo(h.modelo, c.categoria));
  const relacionados = relacionadosDe(c);

  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6 max-sm:pb-24">
      {salida && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-borde bg-superficie px-4 py-3 sm:hidden">
          <strong className="text-xl">{formatoEuros(final)}</strong>
          <a href={salida} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(c.slug, c.titulo, c.tienda)} className="brillo brillo-fijo ml-auto flex-1 rounded-full bg-oferta px-4 py-3 text-center font-bold text-white">
            Ver en Amazon
          </a>
          <BotonCesta compra={salida} slug={c.slug} titulo={c.titulo} texto="🛒 Cesta" className="px-4 py-3" />
        </div>
      )}
      <JsonLd datos={jsonLd} />
      <JsonLd datos={migas} />
      <nav className="text-sm text-texto-suave">
        <Link href="/" className="hover:underline">
          Inicio
        </Link>{" "}
        ›{" "}
        <Link href={`/categoria/${c.categoria}`} className="hover:underline">
          {nombreCategoria(c.categoria)}
        </Link>
      </nav>

      <div className="contents max-sm:hidden"><CuentaAtrasPrecios /></div>

      <article className="grid gap-6 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 sm:p-6 md:grid-cols-2">
        <div className="relative aspect-[16/10] sm:aspect-square w-full overflow-hidden rounded-xl bg-white">
          <Image src={c.foto} alt={c.titulo} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-3 sm:p-6" />
          <span className="absolute left-3 top-3 rounded-full bg-verde-claro px-3 py-0.5 text-sm font-medium text-verde">Oficial</span>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-texto-suave">{t.nombre}</p>
          </div>
          <h1 className="text-2xl font-semibold leading-snug sm:text-3xl">{c.titulo}</h1>
          <p className="text-texto-suave">{c.modelos || "Universal: vale para cualquier coche"}</p>
          <EtiquetasModelo modelos={c.modelos} />
          {c.descripcion && <p className="text-lg text-texto">{c.descripcion}</p>}

          <div className="flex flex-wrap items-baseline gap-x-3">
            <p className="text-4xl font-semibold text-verde">
              {c.desde && <span className="text-xl font-medium">Desde </span>}
              {formatoEuros(final)}
            </p>
            {final < c.precioTienda && <p className="line-through text-texto-suave">{formatoEuros(c.precioTienda)}</p>}
            {ofertaDe(c.id) && (
              <p className="w-fit rounded-lg bg-verde-boton px-3 py-1 text-sm font-bold text-white">
                🔥 Chollo de hoy: −{ofertaDe(c.id)!.pct} % ({ofertaDe(c.id)!.ref === "pvpr" ? "PVPR" : "antes"} {formatoEuros(ofertaDe(c.id)!.antes)})
              </p>
            )}
            {ahorro > 0 && <span className="rounded-md bg-verde-claro px-2 text-sm font-medium text-verde">-{ahorro} %</span>}
          </div>
          {bajada && (
            <p className="insignia-late w-fit rounded-md bg-[#15803d] px-3 py-1.5 text-sm font-bold text-white">
              ↓ {formatoEuros(bajada.antes - c.precioTienda)} menos que el precio de referencia de Amazon ({formatoEuros(bajada.antes)})
            </p>
          )}
          {urgencia && <AvisoUrgencia u={urgencia} grande />}
          {t.codigo && (
            <div className="flex flex-col gap-1.5">
              <p>
                Precio con el cupón de descuento de {t.nombre}. Si la tienda te lo pide al pagar, cópialo y pégalo:
              </p>
              <div>
                <CopiarCodigo codigo={t.codigo} grande />
              </div>
            </div>
          )}
          <p className="text-sm text-texto-suave">Precio consultado el {formatoRevision(c.fecha, c.hora)} (hora peninsular); puede variar. <a href="#aviso-precios" className="underline hover:text-texto">Detalles</a></p>
          <AvisoPrecio fecha={c.fecha} className="w-fit" />

          {salida && (
            <a
              href={salida}
              rel="sponsored nofollow noopener"
              target="_blank"
              {...atributosSalida(c.slug, c.titulo, c.tienda)}
              className="btn-reclamo mt-2 w-fit rounded-full bg-verde-boton px-6 py-3 text-lg font-medium text-white hover:bg-verde-boton-hover"
            >
              Ir al chollo en {t.nombre}
            </a>
          )}
          {c.tienda === "amazon" && (
            <a
              href={urlCestaAmazon([c.id])}
              rel="sponsored nofollow noopener"
              target="_blank"
              {...atributosSalida(c.slug, c.titulo, c.tienda, true)}
              className="btn-reclamo flex w-fit items-center gap-2 rounded-full bg-[#FFA41C] px-6 py-3 text-lg font-bold text-black hover:bg-[#FA8900]"
            >
              <IconoCesta className="size-6" />
              Añadir a la cesta de Amazon (y decidir después)
            </a>
          )}
          <BotonTelegram pos="ficha" texto="Más accesorios para tu eléctrico, en Telegram" className="w-fit" />
          <CompartirFicha ruta={`/chollo/${c.slug}`} titulo={c.titulo} />
        </div>
      </article>
      {propio.length > 0 && (
        <section aria-label="Antes de comprar este modelo" className="flex ancho-texto flex-col gap-2">
          <h2 className="text-2xl font-semibold">Antes de comprar este modelo</h2>
          {propio.map((p) => (
            <p key={p} className="text-texto-suave">
              {p}
            </p>
          ))}
        </section>
      )}
      <section aria-label="Datos del chollo" className="flex ancho-texto flex-col gap-3">
        <h2 className="text-2xl font-semibold">Datos de este chollo</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-texto-suave">
          <dt className="font-medium text-texto">Tienda</dt>
          <dd>{t.nombre}</dd>
          <dt className="font-medium text-texto">Precio en la tienda</dt>
          <dd>{formatoEuros(c.precioTienda)}</dd>
          <dt className="font-medium text-texto">Precio final</dt>
          <dd>
            {c.desde ? "Desde " : ""}
            {formatoEuros(final)}
          </dd>
          <dt className="font-medium text-texto">Categoría</dt>
          <dd>
            <Link href={`/categoria/${c.categoria}`} className="text-verde-boton hover:underline">
              {nombreCategoria(c.categoria)}
            </Link>
          </dd>
          {comparativa && (
            <>
              <dt className="font-medium text-texto">Cómo elegir</dt>
              <dd>
                <Link href={`/comparativas/${comparativa.id}`} className="text-verde-boton hover:underline">
                  {comparativa.nombre}: guía y comparativa
                </Link>
              </dd>
            </>
          )}
          <dt className="font-medium text-texto">Compatible con</dt>
          <dd>
            {c.modelos || "Cualquier coche"}
            {hubsCompatibles.length > 0 && (
              <>
                {" · "}
                {hubsCompatibles.map((h, i) => (
                  <span key={h.modelo}>
                    {i > 0 && ", "}
                    <Link href={`/modelo/${h.modelo}`} className="text-verde-boton hover:underline">
                      más para {h.nombre}
                    </Link>
                  </span>
                ))}
              </>
            )}
          </dd>
          {hubsConCategoria.length > 0 && (
            <>
              <dt className="font-medium text-texto">Ver más</dt>
              <dd>
                {hubsConCategoria.map((h, i) => (
                  <span key={h.modelo}>
                    {i > 0 && ", "}
                    <Link href={`/modelo/${h.modelo}/${c.categoria}`} className="text-verde-boton hover:underline">
                      {nombreCategoria(c.categoria)} para {h.nombre}
                    </Link>
                  </span>
                ))}
              </dd>
            </>
          )}
          <dt className="font-medium text-texto">Precio revisado</dt>
          <dd>{formatoFecha(c.fecha)}</dd>
        </dl>
        {!!c.puntos?.length && (
          <div className="flex flex-col gap-1.5">
            <h3 className="text-lg font-semibold">Lo que anuncia el vendedor</h3>
            {c.tituloCompleto && c.tituloCompleto !== c.titulo && <p className="text-texto-suave">Nombre completo en {t.nombre}: {c.tituloCompleto}</p>}
            <ul className="list-disc pl-5 text-texto-suave">
              {c.puntos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-texto-suave">
          El precio es el de Amazon.es en la última revisión. Antes de pagar, confirma en Amazon el modelo y el año de tu coche: los
          accesorios a medida cambian entre generaciones.
        </p>
      </section>
      <AvisoTelegram pos="ficha-bloque" />
      <section aria-label="Información de Chollo Voltio sobre este producto" className="flex ancho-texto flex-col gap-4">
        <h2 className="text-2xl font-semibold">Qué debes saber antes de comprarlo</h2>
        {texto.secciones.map((s) => (
          <div key={s.id} className="flex flex-col gap-1.5">
            {s.id !== "resumen" && <h3 className="text-lg font-semibold">{s.titulo}</h3>}
            {s.parrafos.map((p) => (
              <p key={p} className="text-texto-suave">
                {p}
              </p>
            ))}
            {s.puntos.length > 0 && (
              <ul className="list-disc pl-5 text-texto-suave">
                {s.puntos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <p className="text-sm text-texto-suave">Los datos salen del catálogo de Chollo Voltio (título, compatibilidad y precio de la tienda); no son una valoración del producto.</p>
      </section>
      <div className="ancho-texto">
        <Faq preguntas={texto.faq} titulo="Preguntas frecuentes sobre este producto" />
      </div>
      <ListaGuias titulo="Guías relacionadas" guias={guiasDeProducto(c)} />
      <TiraChollos titulo={`Más ${nombreCategoria(c.categoria).toLowerCase()} para tu eléctrico`} etiqueta="Chollos relacionados" lista={relacionados} />
    </main>
  );
}

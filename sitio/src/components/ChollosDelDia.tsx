import { BotonCesta } from "@/components/BotonCesta";
import Link from "next/link";
import { aplicarAfiliado, fotoConAncho, formatoEuros } from "@/core";
import { formatoFecha, TEXTO_REVISION } from "@/datos/chollos";
import { FECHA_OFERTAS, OFERTAS_HOY } from "@/lib/ofertas";
import { atributosSalida, enlaceSalida } from "@/lib/salida";
import { TELEGRAM } from "@/lib/telegram";

const CUANTOS = 54;

/** Los descuentos más altos de hoy, arriba de la portada. Si hoy no hay ninguno real, no se pinta nada. */
export function ChollosDelDia() {
  if (!OFERTAS_HOY.length) return null;
  return (
    <section id="chollos-hoy" className="flex scroll-mt-28 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-semibold">⚡ Chollos del {formatoFecha(FECHA_OFERTAS).slice(0, 5)}</h2>
        <a href={TELEGRAM} target="_blank" rel="noopener" className="font-semibold text-verde-boton hover:underline">
          Recíbelos en Telegram →
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
        {OFERTAS_HOY.slice(0, CUANTOS).map(({ oferta, chollo }, i) => {
          const comprar = enlaceSalida(chollo.slug, aplicarAfiliado(chollo.enlace), chollo.enlaceAfiliado);
          return (
            <li key={chollo.id} className="tarjeta-viva flex flex-col gap-2 rounded-xl border border-tarjeta-borde bg-tarjeta p-2.5">
              <Link href={`/chollo/${chollo.slug}`} className="relative overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fotoConAncho(chollo.foto, 300)} alt={chollo.titulo} loading={i < 2 ? "eager" : "lazy"} className="aspect-square w-full rounded-xl bg-white object-contain p-2" />
                <span className="absolute left-2 top-2 rounded-md bg-ficha-descuento px-2 py-1 text-sm font-bold text-ficha-descuento-texto">−{oferta.pct} %</span>
                {oferta.flash && <span className="insignia-late absolute bottom-2 right-2 rounded-md bg-[#FFA41C] px-2 py-1 text-xs font-bold text-black">Oferta flash</span>}
              </Link>
              <Link href={`/chollo/${chollo.slug}`} className="line-clamp-2 text-xs font-medium hover:underline sm:text-sm">{chollo.titulo}</Link>
              <p className="mt-auto flex flex-wrap items-baseline gap-x-2">
                <strong className="text-lg">{formatoEuros(oferta.ahora)}</strong>
                <span className="text-xs text-texto-suave">{oferta.ref === "pvpr" ? "PVPR" : "Antes"} <s>{formatoEuros(oferta.antes)}</s></span>
                <span className="w-full text-xs font-bold text-verde">Ahorras {formatoEuros(oferta.antes - oferta.ahora)}</span>
              </p>
              {comprar && (
                <a href={comprar} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(chollo.slug, chollo.titulo, chollo.tienda)} className="brillo rounded-full bg-oferta px-2 py-1.5 text-center text-xs font-bold text-white hover:bg-oferta-hover">
                  Ver en Amazon
                </a>
              )}
              <BotonCesta compra={comprar} slug={chollo.slug} titulo={chollo.titulo} texto="🛒 Añadir a la cesta" className="px-2 py-1.5 text-xs" />
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-texto-suave">
        Precios y descuentos de Amazon.es del {TEXTO_REVISION} (hora peninsular); pueden cambiar. <a href="#aviso-precios" className="underline">Detalles</a>. Solo entran rebajas de al menos un 10 % y 2 €. En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos.
      </p>
    </section>
  );
}

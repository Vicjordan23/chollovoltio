import Link from "@/components/Enlace";
import { BotonCesta } from "@/components/BotonCesta";
import { aplicarAfiliado, fotoConAncho, formatoEuros } from "@/core";
import { finalDe, type CholloOficial } from "@/datos/chollos";
import type { OFERTAS_HOY } from "@/lib/ofertas";
import { atributosSalida, enlaceSalida } from "@/lib/salida";

type Oferta = (typeof OFERTAS_HOY)[number]["oferta"];

/** Tarjeta pequeña con foto, precio y botones de compra. Con `oferta` enseña además la rebaja de hoy. Va dentro de «rejilla-compra». */
export function TarjetaCompra({ chollo, oferta, prioridad = false }: { chollo: CholloOficial; oferta?: Oferta; prioridad?: boolean }) {
  const comprar = enlaceSalida(chollo.slug, aplicarAfiliado(chollo.enlace), chollo.enlaceAfiliado);
  return (
    <li className="tarjeta-viva flex flex-col gap-2 rounded-xl border border-tarjeta-borde bg-tarjeta p-2.5">
      <Link href={`/chollo/${chollo.slug}`} className="relative overflow-hidden rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fotoConAncho(chollo.foto, 300)} alt={chollo.titulo} loading={prioridad ? "eager" : "lazy"} className="aspect-square w-full rounded-xl bg-white object-contain p-2" />
        {oferta && <span className="absolute left-2 top-2 rounded-md bg-ficha-descuento px-2 py-1 text-sm font-bold text-ficha-descuento-texto">−{oferta.pct} %</span>}
        {oferta?.flash && <span className="insignia-late absolute bottom-2 right-2 rounded-md bg-[#FFA41C] px-2 py-1 text-xs font-bold text-black">Oferta flash</span>}
      </Link>
      <Link href={`/chollo/${chollo.slug}`} className="line-clamp-2 text-xs font-medium hover:underline sm:text-sm">{chollo.titulo}</Link>
      <p className="mt-auto flex flex-wrap items-baseline gap-x-2">
        <strong className="text-lg">{chollo.desde && !oferta && "Desde "}{formatoEuros(oferta ? oferta.ahora : finalDe(chollo))}</strong>
        {oferta && (
          <>
            <span className="text-xs text-texto-suave">{oferta.ref === "pvpr" ? "PVPR" : "Antes"} <s>{formatoEuros(oferta.antes)}</s></span>
            <span className="w-full text-xs font-bold text-verde">Ahorras {formatoEuros(oferta.antes - oferta.ahora)}</span>
          </>
        )}
      </p>
      {comprar && (
        <a href={comprar} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(chollo.slug, chollo.titulo, chollo.tienda)} className="brillo rounded-full bg-oferta px-2 py-1.5 text-center text-xs font-bold text-white hover:bg-oferta-hover">
          Ver en Amazon
        </a>
      )}
      <BotonCesta compra={comprar} slug={chollo.slug} titulo={chollo.titulo} texto="🛒 Añadir a la cesta" className="px-2 py-1.5 text-xs" />
    </li>
  );
}

"use client";

import Link from "@/components/Enlace";
import { useState } from "react";
import { formatoEuros } from "@/core";
import { urlCestaAmazon } from "@/lib/amazon";
import { atributosSalida } from "@/lib/salida";

export interface ProductoKit {
  asin: string;
  slug: string;
  pieza: string;
  porque: string;
  titulo: string;
  foto: string;
  precio: number;
  desde: boolean;
  marcado: boolean;
}

/** Lista del kit con casillas: se quita lo que ya se tiene y el resto va junto a la cesta de Amazon. */
export function CestaKit({ slug, nombre, productos }: { slug: string; nombre: string; productos: ProductoKit[] }) {
  const [fuera, setFuera] = useState(() => new Set(productos.filter((p) => !p.marcado).map((p) => p.asin)));
  const dentro = productos.filter((p) => !fuera.has(p.asin));
  const total = dentro.reduce((s, p) => s + p.precio, 0);
  const cambiar = (asin: string) =>
    setFuera((antes) => {
      const nuevo = new Set(antes);
      if (!nuevo.delete(asin)) nuevo.add(asin);
      return nuevo;
    });
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {productos.map((p) => {
          const puesto = !fuera.has(p.asin);
          return (
            <li key={p.asin} className={`flex items-center gap-3 rounded-xl border bg-tarjeta p-3 ${puesto ? "border-tarjeta-borde" : "border-dashed border-borde"}`}>
              <input type="checkbox" checked={puesto} onChange={() => cambiar(p.asin)} aria-label={`Incluir ${p.pieza}`} className="size-6 shrink-0 accent-[var(--verde-boton)]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.foto} alt="" loading="lazy" className={`size-20 shrink-0 rounded-lg bg-white object-contain p-1 sm:size-24 ${puesto ? "" : "opacity-50"}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <strong className="text-lg leading-tight">{p.pieza}</strong>
                <span className="text-sm text-texto-suave">{p.porque}</span>
                <Link href={`/chollo/${p.slug}`} className="line-clamp-2 text-sm text-verde-boton hover:underline">{p.titulo}</Link>
              </div>
              <span className="shrink-0 text-right text-lg font-bold">
                {p.desde && <span className="block text-xs font-normal text-texto-suave">desde</span>}
                {formatoEuros(p.precio)}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-borde bg-superficie p-4">
        <p aria-live="polite">
          <span className="block text-sm text-texto-suave">{dentro.length} de {productos.length} productos</span>
          <strong className="text-2xl">{formatoEuros(total)}</strong>
        </p>
        {dentro.length > 0 ? (
          <a
            href={urlCestaAmazon(dentro.map((p) => p.asin))}
            rel="sponsored nofollow noopener"
            target="_blank"
            {...atributosSalida(`kit-${slug}`, nombre, "amazon", true)}
            className="w-full rounded-full border-2 border-black bg-[#FFA41C] px-6 py-3 text-center text-lg font-bold text-black hover:bg-[#FA8900] sm:w-auto"
          >
            Añadir {dentro.length === 1 ? "1 producto" : `los ${dentro.length}`} a la cesta de Amazon
          </a>
        ) : (
          <span className="text-texto-suave">Marca al menos un producto.</span>
        )}
      </div>
    </div>
  );
}

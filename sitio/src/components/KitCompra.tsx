"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { fotoConAncho, formatoEuros } from "@/core";
import { CLASE_CESTA, Carrito } from "@/components/BotonCesta";
import { urlCestaAmazon } from "@/lib/amazon";
import type { KitListo } from "@/lib/kits";
import { atributosSalida } from "@/lib/salida";

/** Las piezas de un kit: se quitan, se cambian por otra opción y van todas juntas a la cesta de Amazon. */
export function KitCompra({ kit }: { kit: KitListo }) {
  const id = useId();
  const [quitadas, setQuitadas] = useState<number[]>([]);
  const [elegidas, setElegidas] = useState<number[]>(() => kit.piezas.map(() => 0));
  const dentro = kit.piezas.flatMap((p, i) => (quitadas.includes(i) ? [] : [p.opciones[elegidas[i]!]!]));
  const total = dentro.reduce((t, o) => t + o.precio, 0);
  const alternar = (i: number) => setQuitadas((q) => (q.includes(i) ? q.filter((x) => x !== i) : [...q, i]));
  const elegir = (i: number, n: number) => setElegidas((e) => e.map((x, j) => (j === i ? n : x)));

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-3 md:grid-cols-2">
        {kit.piezas.map((p, i) => {
          const o = p.opciones[elegidas[i]!]!;
          const puesta = !quitadas.includes(i);
          return (
            <li key={p.nombre} className={`flex flex-col gap-2 rounded-xl border bg-tarjeta p-3 ${puesta ? "border-verde-boton" : "border-tarjeta-borde"}`}>
              <label className="flex min-h-8 cursor-pointer items-center gap-2 font-semibold">
                <input type="checkbox" checked={puesta} onChange={() => alternar(i)} className="size-5 shrink-0 accent-[var(--verde-boton)]" />
                {p.nombre}
              </label>
              <div className={`flex gap-3 ${puesta ? "" : "opacity-50"}`}>
                <Link href={`/chollo/${o.slug}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fotoConAncho(o.foto, 200)} alt="" loading="lazy" width={88} height={88} className="size-[88px] rounded-lg bg-white object-contain p-1" />
                </Link>
                <div className="flex min-w-0 flex-col gap-1">
                  <Link href={`/chollo/${o.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
                    {o.titulo}
                  </Link>
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <strong className="text-lg">
                      {o.desde && "Desde "}
                      {formatoEuros(o.precio)}
                    </strong>
                    {o.rebaja && <span className="rounded bg-ficha-descuento px-1.5 py-0.5 text-xs font-bold text-ficha-descuento-texto">−{o.rebaja} %</span>}
                  </p>
                </div>
              </div>
              <p className="text-sm text-texto-suave">{p.texto}</p>
              {p.opciones.length > 1 && (
                <fieldset className="mt-auto flex flex-wrap items-center gap-2">
                  <legend className="sr-only">Opciones de {p.nombre}</legend>
                  <span aria-hidden className="text-sm text-texto-suave">
                    Elige:
                  </span>
                  {p.opciones.map((x, n) => (
                    <label
                      key={x.asin}
                      title={x.titulo}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${n === elegidas[i] ? "border-verde-boton bg-verde-boton text-white" : "border-borde hover:border-verde-boton"}`}
                    >
                      <input type="radio" name={`${id}-${i}`} checked={n === elegidas[i]} onChange={() => elegir(i, n)} aria-label={`${x.titulo}, ${formatoEuros(x.precio)}`} className="sr-only" />
                      {formatoEuros(x.precio)}
                    </label>
                  ))}
                </fieldset>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-3 rounded-xl border-2 border-verde-boton bg-tarjeta p-4 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-lg">
          {dentro.length === 0 ? (
            "Marca al menos una cosa."
          ) : (
            <>
              {dentro.length === 1 ? "1 cosa" : `${dentro.length} cosas`}, {dentro.some((o) => o.desde) && "desde "}
              <strong className="text-2xl">{formatoEuros(total)}</strong>
            </>
          )}
        </p>
        {dentro.length > 0 && (
          <a
            href={urlCestaAmazon(dentro.map((o) => o.asin))}
            rel="sponsored nofollow noopener"
            target="_blank"
            {...atributosSalida(dentro[0]!.slug, `Kit: ${kit.titulo}`, "amazon", true)}
            className={`${CLASE_CESTA} px-5 py-3 text-base`}
          >
            <Carrito />
            {dentro.length === 1 ? "Añadir a la cesta de Amazon" : `Añadir las ${dentro.length} a la cesta de Amazon`}
          </a>
        )}
      </div>
    </div>
  );
}

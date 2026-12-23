import Link from "next/link";
import { fotoConAncho, formatoEuros } from "@/core";
import { SelloPrecio } from "@/components/SelloPrecio";
import { COMPARATIVAS, comparados, GRUPOS } from "@/lib/comparativas";

/** Todas las comparativas, por grupos, con las fotos de sus productos y el precio de partida. */
export function Comparativas() {
  return (
    <div className="flex flex-col gap-6">
      <SelloPrecio />
      {GRUPOS.map((grupo) => (
        <section key={grupo} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold uppercase tracking-wide">{grupo}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {COMPARATIVAS.filter((c) => c.grupo === grupo).map((c) => {
              const lista = comparados(c);
              if (lista.length === 0) return null;
              return (
                <li key={c.id}>
                  <Link href={`/comparativas/${c.id}`} className="tarjeta-viva flex h-full flex-col gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
                    <span className="flex items-center gap-2 text-lg font-semibold">
                      <span aria-hidden>{c.icono}</span> {c.nombre}
                    </span>
                    <span className="grid grid-cols-3 gap-2">
                      {lista.slice(0, 3).map((x) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={x.chollo.slug} src={fotoConAncho(x.chollo.foto, 240)} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-white object-contain p-1" />
                      ))}
                    </span>
                    <span className="text-sm text-texto-suave">
                      {lista.length} comparados · desde <strong className="text-texto">{formatoEuros(Math.min(...lista.map((x) => x.final)))}</strong>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

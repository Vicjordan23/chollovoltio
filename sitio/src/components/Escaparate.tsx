import Link from "@/components/Enlace";
import { fotoConAncho, formatoEuros } from "@/core";
import { OFERTAS_HOY } from "@/lib/ofertas";

const CUANTOS = 12;
/** Con menos, la cinta no llena el ancho y se ve el mismo producto repetido. */
const MINIMO = 6;
const SEGUNDOS_POR_PRODUCTO = 5;

/** Cinta en movimiento con los mayores descuentos reales de hoy. Si hoy hay pocos, no se pinta. */
export function Escaparate() {
  const lista = OFERTAS_HOY.slice(0, CUANTOS);
  if (lista.length < MINIMO) return null;
  // La segunda tira es una copia para que la vuelta no tenga salto: fuera del teclado y de los lectores de pantalla.
  const tira = (copia: boolean) => (
    <ul className="escaparate-tira" aria-hidden={copia || undefined}>
      {lista.map(({ oferta, chollo }) => (
        <li key={chollo.id}>
          <Link href={`/chollo/${chollo.slug}`} prefetch={false} tabIndex={copia ? -1 : undefined} className="flex h-16 w-64 items-center gap-3 px-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fotoConAncho(chollo.foto, 120)} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-lg bg-white object-contain p-0.5" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{chollo.titulo}</span>
              <span className="flex items-baseline gap-2">
                <strong>{formatoEuros(oferta.ahora)}</strong>
                <span className="rounded bg-oferta px-1.5 text-xs font-bold text-white">−{oferta.pct} %</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Mayores descuentos de hoy" className="escaparate" style={{ "--duracion": `${lista.length * SEGUNDOS_POR_PRODUCTO}s` } as React.CSSProperties}>
      <div className="escaparate-pista">
        {tira(false)}
        {tira(true)}
      </div>
      <label className="escaparate-pausa">
        <input type="checkbox" className="sr-only" aria-label="Parar el movimiento" />
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
      </label>
    </section>
  );
}

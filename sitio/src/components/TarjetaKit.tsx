import Link from "@/components/Enlace";
import { fotoConAncho, formatoEuros } from "@/core";
import type { KITS } from "@/lib/kits";

/** Tarjeta de un kit con las fotos de lo que lleva dentro. */
export function TarjetaKit({ k }: { k: (typeof KITS)[number] }) {
  const { kit, piezas, total } = k;
  const fijas = piezas.filter((x) => !x.pieza.opcional);
  return (
    <li>
      <Link href={`/kits/${kit.slug}`} className="tarjeta-viva flex h-full flex-col gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
        <span className="text-xl font-semibold">
          <span aria-hidden>{kit.icono}</span> {kit.nombre}
        </span>
        <span className="grid grid-cols-4 gap-2">
          {fijas.slice(0, 4).map(({ chollo }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={chollo.id} src={fotoConAncho(chollo.foto, 200)} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-white object-contain p-1" />
          ))}
        </span>
        <span className="text-sm text-texto-suave">{fijas.map((x) => x.pieza.nombre).join(" · ")}</span>
        <span className="mt-auto font-bold">
          {fijas.length} productos, {formatoEuros(total)}
        </span>
      </Link>
    </li>
  );
}

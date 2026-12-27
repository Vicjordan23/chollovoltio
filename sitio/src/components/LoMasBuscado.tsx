import Link from "@/components/Enlace";
import { DESTACADO } from "@/lib/destacado";

/** Llamada a la página destacada: pastilla en el menú de la cabecera o franja grande en la portada. */
export function LoMasBuscado({ grande = false }: { grande?: boolean }) {
  const d = DESTACADO;
  if (grande)
    return (
      <Link href={d.ruta} className="brillo brillo-fijo flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-gradient-to-r from-[#ffc21a] to-[#5aa6ff] px-5 py-4 text-[#0a1120] hover:brightness-110">
        <span className="rounded-full bg-[#0a1120] px-3 py-1 text-xs font-bold uppercase text-[#ffc21a]">⚡ Lo más buscado ahora</span>
        <span className="text-lg font-bold">{d.titulo} →</span>
      </Link>
    );
  return (
    <Link href={d.ruta} className="-my-0.5 max-w-[26rem] shrink-0 truncate rounded-full bg-verde-boton px-3 py-0.5 font-bold hover:bg-verde-boton-hover">
      ⚡ Lo más buscado: {d.titulo}
    </Link>
  );
}

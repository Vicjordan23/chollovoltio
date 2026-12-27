"use client";

import Link from "@/components/Enlace";
import { usePathname } from "next/navigation";
import type { EntradaMenu } from "@/lib/secciones";

/** Menú de la web: columna a la izquierda en pantallas anchas; en móvil, tira que se desliza. */
export function MenuLateral({ entradas }: { entradas: EntradaMenu[] }) {
  const ruta = usePathname();
  const grupos = [...new Set(entradas.map((e) => e.grupo))];
  const enlace = (e: EntradaMenu) => {
    const activo = ruta === e.href;
    const clases = `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm hover:bg-superficie lg:whitespace-normal ${activo ? "bg-verde-boton font-bold text-white hover:bg-verde-boton" : ""}`;
    const texto = (
      <>
        <span aria-hidden>{e.icono}</span>
        {e.nombre}
      </>
    );
    return e.href.startsWith("http") ? (
      <a key={e.href} href={e.href} target="_blank" rel="noopener" className={clases}>
        {texto}
      </a>
    ) : (
      <Link key={e.href} href={e.href} prefetch={false} aria-current={activo ? "page" : undefined} className={clases}>
        {texto}
      </Link>
    );
  };
  return (
    <>
      <nav aria-label="Secciones" className="menu-lateral font-menu flex gap-1 overflow-x-auto border-b border-borde px-3 py-2 lg:hidden">
        {entradas.filter((e) => !e.soloAncho).map(enlace)}
      </nav>
      <nav aria-label="Secciones" className="menu-lateral font-menu hidden w-60 shrink-0 flex-col gap-4 border-r border-borde p-3 lg:flex">
        {grupos.map((g) => (
          <div key={g} className="flex flex-col gap-0.5">
            <p className="menu-grupo px-3 py-1 text-xs font-bold uppercase tracking-widest">{g}</p>
            {entradas.filter((e) => e.grupo === g).map(enlace)}
          </div>
        ))}
      </nav>
    </>
  );
}

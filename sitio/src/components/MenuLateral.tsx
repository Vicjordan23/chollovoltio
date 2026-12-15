"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface EntradaMenu {
  id: string;
  nombre: string;
  icono: string;
  grupo: string;
}

/** Menú por tipo de producto: columna a la izquierda en pantallas anchas; en móvil, tira que se desliza. */
export function MenuLateral({ entradas }: { entradas: EntradaMenu[] }) {
  const ruta = usePathname();
  const grupos = [...new Set(entradas.map((e) => e.grupo))];
  const enlace = (e: EntradaMenu) => {
    const href = `/comparativas/${e.id}`;
    const activo = ruta === href;
    return (
      <Link
        key={e.id}
        href={href}
        aria-current={activo ? "page" : undefined}
        className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm hover:bg-superficie lg:whitespace-normal ${activo ? "bg-verde-boton font-bold text-white hover:bg-verde-boton" : ""}`}
      >
        <span aria-hidden>{e.icono}</span>
        {e.nombre}
      </Link>
    );
  };
  return (
    <>
      <nav aria-label="Tipos de producto" className="menu-lateral font-menu flex gap-1 overflow-x-auto border-b border-borde px-3 py-2 lg:hidden">
        {entradas.map(enlace)}
      </nav>
      <nav aria-label="Tipos de producto" className="menu-lateral font-menu hidden w-60 shrink-0 flex-col gap-3 border-r border-borde p-3 lg:flex">
        {grupos.map((g) => (
          <div key={g} className="flex flex-col gap-0.5">
            <p className="px-3 text-xs font-bold uppercase tracking-widest text-texto-suave">{g}</p>
            {entradas.filter((e) => e.grupo === g).map(enlace)}
          </div>
        ))}
      </nav>
    </>
  );
}

"use client";

import Link from "next/link";
import { MODELOS_WEB } from "@/core";

/** Cuenta el clic sin cookies ni datos de la persona (lo ve el panel de administración). */
const contar = (id: string) => {
  try {
    navigator.sendBeacon("/api/modelo", id);
  } catch {
    /* sin recuento, la navegación sigue */
  }
};

/** Filtro de la portada: un botón por modelo con accesorios a medida. */
export function FiltroModelo() {
  return (
    <nav aria-label="Filtrar por tu coche" className="flex shrink-0 flex-col gap-2 lg:max-w-md lg:items-end">
      <span className="text-sm font-semibold">¿Qué eléctrico tienes?</span>
      <ul className="flex flex-wrap gap-2 lg:justify-end">
        {MODELOS_WEB.map((m) => (
          <li key={m.id}>
            <Link
              href={`/modelo/${m.id}`}
              onClick={() => contar(m.id)}
              className="block rounded-full border-2 border-borde bg-superficie px-3 py-1 text-sm font-bold transition hover:border-verde-boton"
            >
              {m.nombre}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

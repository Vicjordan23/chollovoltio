"use client";

import Link from "@/components/Enlace";
import { Seccion } from "@/components/Seccion";
import { useEffect, useState, type ReactNode } from "react";

interface Popular {
  slug: string;
  titulo: string;
  foto: string;
  precio: string;
  tienda: string;
}

/** Productos con más clics en los últimos 30 días (recuento propio de la web). */
export function MasClicados({ inicial, sello }: { inicial: Popular[]; sello?: ReactNode }) {
  const [lista, setLista] = useState(inicial);
  useEffect(() => {
    fetch("/api/populares")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { productos?: Popular[] } | null) => {
        if (j?.productos?.length) setLista([...j.productos, ...inicial].filter((p, i, a) => a.findIndex((q) => q.slug === p.slug) === i).slice(0, 8));
      })
      .catch(() => {});
  }, [inicial]);
  return (
    <Seccion id="mas-visto" icono="🔥" titulo="Lo que más se está mirando" color="#a34a00">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {lista.map((p) => (
          <li key={p.slug}>
            <Link href={`/chollo/${p.slug}`} className="tarjeta-viva flex h-full flex-col gap-2 rounded-2xl border border-tarjeta-borde bg-tarjeta p-3 hover:border-verde-boton">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.foto} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-white object-contain p-1" />
              <span className="line-clamp-2 text-sm">{p.titulo}</span>
              <span className="mt-auto flex items-baseline justify-between gap-2">
                <strong className="text-lg">{p.precio}</strong>
                <span className="text-xs text-texto-suave">{p.tienda}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {sello}
    </Seccion>
  );
}

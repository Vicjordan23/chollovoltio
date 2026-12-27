"use client";

import Link from "@/components/Enlace";
import { useState } from "react";

export interface FilaCoche {
  id: string;
  nombre: string;
  version: string;
  maletero: number;
  largo: number;
  ancho: number;
  real: number;
  frio: number | null;
  dc: number;
}

const COLUMNAS = [
  { clave: "maletero", texto: "Maletero", unidad: "l", sube: false },
  { clave: "real", texto: "Autonomía real", unidad: "km", sube: false },
  { clave: "frio", texto: "Autopista con frío", unidad: "km", sube: false },
  { clave: "largo", texto: "Largo", unidad: "cm", sube: true },
  { clave: "ancho", texto: "Ancho", unidad: "cm", sube: true },
  { clave: "dc", texto: "Carga rápida", unidad: "kW", sube: false },
] as const;

type Clave = (typeof COLUMNAS)[number]["clave"];

/** Los coches en una tabla que se ordena pulsando la columna. Sin JavaScript sale ordenada por maletero. */
export function TablaCoches({ filas }: { filas: FilaCoche[] }) {
  const [clave, setClave] = useState<Clave>("maletero");
  const sube = COLUMNAS.find((c) => c.clave === clave)!.sube;
  const orden = [...filas].sort((a, b) => ((a[clave] ?? 0) - (b[clave] ?? 0)) * (sube ? 1 : -1));
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Ordenar por" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Ordenar por:</span>
        {COLUMNAS.map((c) => (
          <button
            key={c.clave}
            type="button"
            aria-pressed={clave === c.clave}
            onClick={() => setClave(c.clave)}
            className={`rounded-full border px-3 py-1.5 font-medium ${clave === c.clave ? "border-verde-boton bg-verde-boton text-white" : "border-borde bg-superficie hover:border-verde-boton"}`}
          >
            {c.texto}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-borde bg-superficie">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr>
              <th scope="col" className="p-3">Coche</th>
              {COLUMNAS.map((c) => (
                <th key={c.clave} scope="col" aria-sort={clave === c.clave ? (c.sube ? "ascending" : "descending") : undefined} className={`whitespace-nowrap p-3 text-right ${clave === c.clave ? "text-verde-boton" : ""}`}>
                  {c.texto}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orden.map((f) => (
              <tr key={f.id} className="border-t border-borde">
                <th scope="row" className="p-3 font-medium">
                  <Link href={`/coches/${f.id}`} className="text-verde-boton hover:underline">{f.nombre}</Link>
                  <span className="block text-xs font-normal text-texto-suave">{f.version}</span>
                </th>
                {COLUMNAS.map((c) => (
                  <td key={c.clave} className={`whitespace-nowrap p-3 text-right tabular-nums ${clave === c.clave ? "font-bold" : ""}`}>
                    {f[c.clave] === null ? "—" : `${f[c.clave]!.toLocaleString("es-ES")} ${c.unidad}`}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

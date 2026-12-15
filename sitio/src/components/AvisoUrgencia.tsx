"use client";

import { useEffect, useState } from "react";
import type { Urgencia } from "@/datos/chollos";

/** Cuenta atrás hasta el fin de la oferta flash (solo si Amazon da la hora). */
function useQueda(fin?: string) {
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    if (!fin) return;
    const pinta = () => {
      const ms = Date.parse(fin) - Date.now();
      if (!(ms > 0)) return setTexto(null);
      const h = Math.floor(ms / 3_600_000);
      const m = Math.floor((ms % 3_600_000) / 60_000);
      setTexto(h > 47 ? null : `termina en ${h} h ${m} min`);
    };
    pinta();
    const id = setInterval(pinta, 30_000);
    return () => clearInterval(id);
  }, [fin]);
  return texto;
}

/** Avisos de Amazon de pocas unidades u oferta flash. Nada inventado: si la oferta ya terminó, no se muestra. */
export function AvisoUrgencia({ u, grande = false }: { u: Urgencia; grande?: boolean }) {
  const queda = useQueda(u.fin);
  const clase = `w-fit rounded-md font-bold ${grande ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs sm:text-sm"}`;
  const flashVigente = u.flash && (!u.fin || queda !== null);
  return (
    <span className="flex flex-wrap gap-1.5">
      {flashVigente && <span className={`${clase} bg-[#ff9900] text-black`}>⚡ Oferta flash en Amazon{queda ? `: ${queda}` : ""}</span>}
      {u.pocas && <span className={`${clase} bg-[#dc2626] text-white`}>⚠ {u.mensaje ?? "Quedan pocas unidades en Amazon"}</span>}
    </span>
  );
}

"use client";
import { useEffect, useState } from "react";

const madrid = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const diaMadrid = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" });

const dos = (n: number) => String(n).padStart(2, "0");

/**
 * Fecha de los chollos y cuenta atrás hasta que acaba el día (12/12/2026, pedido de Vic):
 * así quien entra sabe si el chollo es de hoy o de otro día. Si los datos son de otro día,
 * no hay cuenta atrás: se dice claramente que pueden haber caducado.
 */
export function CuentaAtrasChollos({ fecha }: { fecha: string }) {
  const [ahora, setAhora] = useState<Date | null>(null);
  useEffect(() => {
    const tic = () => setAhora(new Date());
    tic();
    const id = setInterval(tic, 1000);
    return () => clearInterval(id);
  }, []);

  const [, m, d] = fecha.split("-");
  const dm = `${d}/${m}`;
  if (!ahora) return <p className="rounded-xl bg-tarjeta px-3 py-2 text-sm font-semibold" suppressHydrationWarning>Chollos del {dm}</p>;

  if (diaMadrid.format(ahora) !== fecha) {
    return (
      <p className="rounded-xl border border-tarjeta-borde bg-tarjeta px-3 py-2 text-sm font-semibold" role="status">
        ⚠️ Estos chollos son del {dm} y pueden haber caducado. La web se actualiza varias veces al día.
      </p>
    );
  }

  const [h = 0, mi = 0, s = 0] = madrid.format(ahora).split(":").map(Number);
  const resta = 86400 - (h * 3600 + mi * 60 + s);
  const reloj = `${dos(Math.floor(resta / 3600))}:${dos(Math.floor((resta % 3600) / 60))}:${dos(resta % 60)}`;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-verde-boton px-3 py-2 text-sm font-bold text-white" role="timer" aria-label={`Estos chollos del ${dm} terminan hoy en ${reloj}`}>
      <span>⏱ Chollos de HOY ({dm}): solo valen hoy</span>
      <span className="tabular-nums text-lg" suppressHydrationWarning>termina en {reloj}</span>
    </p>
  );
}

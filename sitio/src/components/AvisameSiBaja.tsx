"use client";

import Link from "next/link";
import { useState } from "react";
import { formatoEuros } from "@/core";

/** Las alertas de las tres webs se guardan y se envían desde Chollesla (repo teslachollos, lib/avisos-precio.ts). */
const RUTA = "https://chollesla.es/api/avisos-precio";
const BOT = "teslaaccesorios_bot";

const ERRORES: Record<string, string> = {
  email: "Revisa el email: no parece correcto.",
  objetivo: "Pon un precio más bajo que el de ahora.",
  maximo: "Ya tienes 20 alertas activas, el máximo.",
};

/** «Avísame si baja»: alerta de precio de un producto, por email o por Telegram, sin cuenta. Un solo aviso por alerta. */
export function AvisameSiBaja({ asin, precio }: { asin: string; precio: number }) {
  const [estado, setEstado] = useState<"libre" | "enviando" | "hecho">("libre");
  const [error, setError] = useState("");
  const [baja, setBaja] = useState("");
  const [objetivo, setObjetivo] = useState("");

  async function pedir(extra: object): Promise<{ token: string | null } | null> {
    setError("");
    const euros = Number(objetivo.replace(",", "."));
    const centimos = objetivo.trim() ? Math.round(euros * 100) : null;
    if (centimos !== null && !(centimos > 0 && centimos < precio)) {
      setError(ERRORES.objetivo);
      return null;
    }
    setEstado("enviando");
    try {
      const r = await fetch(RUTA, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asin, base: precio, objetivo: centimos, ...extra }),
      });
      const j = (await r.json().catch(() => ({}))) as { token?: string | null; error?: string };
      if (r.ok) return { token: j.token ?? null };
      setError(ERRORES[j.error ?? ""] ?? "No se ha podido guardar. Prueba en un rato.");
    } catch {
      setError("No se ha podido guardar. Prueba en un rato.");
    }
    setEstado("libre");
    return null;
  }

  async function porEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const r = await pedir({ email: datos.get("email"), web: datos.get("web") });
    if (!r) return;
    setBaja(r.token ? `${RUTA}/baja?t=${r.token}` : "");
    setEstado("hecho");
  }

  async function porTelegram() {
    const r = await pedir({});
    if (!r?.token) return;
    setEstado("libre");
    window.location.href = `https://t.me/${BOT}?start=${r.token}`;
  }

  return (
    <section aria-label="Avísame si baja de precio" className="flex flex-col gap-3 rounded-xl border border-borde bg-superficie p-4 print:hidden">
      <h2 className="text-base font-bold">🔔 Avísame si baja de {formatoEuros(precio)}</h2>
      {estado === "hecho" ? (
        <p className="text-sm">
          <b className="text-verde-boton">Hecho.</b> {objetivo.trim() ? `Te escribiremos cuando cueste ${objetivo.trim()} € o menos.` : "Te escribiremos cuando baje al menos un 3 %."} Mira también en promociones o spam.{" "}
          {baja && (
            <a href={baja} rel="nofollow" className="underline">
              Quitar esta alerta
            </a>
          )}
        </p>
      ) : (
        <form onSubmit={porEmail} className="flex flex-col gap-2">
          <label className="flex flex-wrap items-center gap-2 text-sm text-texto-suave">
            Precio máximo
            <input
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
              inputMode="decimal"
              maxLength={8}
              placeholder="opcional"
              className="w-20 rounded-lg border border-borde bg-fondo px-2 py-1.5 text-sm text-texto"
            />
            €
          </label>
          <div className="flex flex-wrap gap-2">
            <label htmlFor="aviso-email" className="sr-only">
              Tu email
            </label>
            <input
              id="aviso-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="tu@email.com"
              className="min-w-40 flex-1 rounded-lg border border-borde bg-fondo px-3 py-2 text-sm"
            />
            {/* Campo trampa para robots: las personas no lo ven. */}
            <input name="web" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <button type="submit" disabled={estado === "enviando"} className="rounded-lg bg-verde-boton px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60">
              Avísame por email
            </button>
          </div>
          <button
            type="button"
            onClick={() => void porTelegram()}
            disabled={estado === "enviando"}
            className="w-fit rounded-lg border-2 border-[#229ED9] px-4 py-1.5 text-sm font-semibold text-[#229ED9] hover:bg-[#229ED9] hover:text-white disabled:opacity-60"
          >
            Avísame por Telegram
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <p className="text-xs text-texto-suave">
        Un solo aviso y sin cuenta. El aviso lo envía Chollesla, nuestra otra web. Más en la{" "}
        <Link href="/privacidad" className="underline">
          política de privacidad
        </Link>
        .
      </p>
    </section>
  );
}

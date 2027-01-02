"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BotonTelegram } from "@/components/AvisoTelegram";
import { TELEGRAM_FRASE, TELEGRAM_REGALO } from "@/lib/telegram";

/**
 * Invitación al canal cuando la persona se va (23/12/2026, pedido de Vic). Una tarjeta pequeña abajo, nunca encima del
 * texto entero: sin fondo oscuro, sin robar el foco y una sola vez por visita. No sale si aún está el aviso de cookies,
 * si se llega desde Telegram ni a quien ya dijo que está dentro.
 * Ordenador: el ratón sale por arriba. Móvil: tras un rato leyendo, se vuelve hacia arriba.
 */
const VISTO = "telegram-visto"; // sessionStorage: solo esta visita
const DENTRO = "telegram-dentro"; // localStorage: lo pone la persona al pulsar «Unirme» o «Ya estoy»
const ESPERA_RATON = 10_000;
const ESPERA_MOVIL = 25_000;
const LEIDO = 1200; // píxeles bajados antes de contar como lectura
const VUELTA = 500; // píxeles que se sube después

function callar(paraSiempre: boolean) {
  try {
    sessionStorage.setItem(VISTO, "1");
    if (paraSiempre) localStorage.setItem(DENTRO, "1");
  } catch {
    /* sin almacenamiento: vale para esta página */
  }
}

function callado(): boolean {
  try {
    if (new URLSearchParams(location.search).get("utm_source") === "telegram" || /^https:\/\/(t\.me|web\.telegram\.org)\//.test(document.referrer)) callar(false);
    return sessionStorage.getItem(VISTO) === "1" || localStorage.getItem(DENTRO) === "1";
  } catch {
    return true; // si no se puede recordar que ya salió, mejor no enseñarla
  }
}

/** Hora a la que empezó la visita: cada página se carga entera, así que el rato leyendo se suma entre páginas. */
function empezo(): number {
  try {
    const hora = Number(sessionStorage.getItem("visita-empezo")) || Date.now();
    sessionStorage.setItem("visita-empezo", String(hora));
    return hora;
  } catch {
    return Date.now();
  }
}

export function AvisoSalida() {
  const [visible, setVisible] = useState(false);
  const enFicha = usePathname().startsWith("/chollo/");

  useEffect(() => {
    if (callado()) return;
    const inicio = empezo();
    let maximo = 0;
    const quitar = () => {
      document.documentElement.removeEventListener("mouseleave", alSalir);
      window.removeEventListener("scroll", alMover);
    };
    const mostrar = () => {
      if (document.querySelector("[data-aviso-cookies]")) return;
      quitar();
      if (callado()) return;
      callar(false);
      setVisible(true);
    };
    const alSalir = (e: MouseEvent) => {
      if (e.clientY <= 0 && Date.now() - inicio > ESPERA_RATON) mostrar();
    };
    const alMover = () => {
      const y = window.scrollY;
      if (y > maximo) maximo = y;
      else if (maximo > LEIDO && maximo - y > VUELTA && Date.now() - inicio > ESPERA_MOVIL) mostrar();
    };
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) document.documentElement.addEventListener("mouseleave", alSalir);
    else window.addEventListener("scroll", alMover, { passive: true });
    return quitar;
  }, []);

  useEffect(() => {
    // Quien entra en el canal desde cualquier botón de la web ya no necesita la invitación.
    const alPulsar = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("a[data-telegram]")) return;
      callar(true);
      setVisible(false);
    };
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisible(false);
    };
    document.addEventListener("click", alPulsar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("click", alPulsar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, []);

  if (!visible) return null;
  return (
    <aside
      aria-label="Invitación al canal de Telegram"
      className={`fixed right-3 z-40 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-borde bg-superficie p-4 text-texto shadow-2xl sm:bottom-4 sm:right-4 ${enFicha ? "bottom-24" : "bottom-3"}`}
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={() => setVisible(false)}
        className="absolute right-1 top-1 flex size-11 items-center justify-center text-2xl leading-none text-texto-suave hover:text-texto"
      >
        ×
      </button>
      <p className="pr-9 font-bold">Antes de irte: {TELEGRAM_REGALO}, gratis</p>
      <p className="mt-1 text-sm text-texto-suave">Está fijado en nuestro canal de Telegram. {TELEGRAM_FRASE}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <BotonTelegram pos="salida" />
        <button
          type="button"
          onClick={() => {
            callar(true);
            setVisible(false);
          }}
          className="py-2 text-sm text-texto-suave underline hover:text-texto"
        >
          Ya estoy dentro
        </button>
      </div>
    </aside>
  );
}

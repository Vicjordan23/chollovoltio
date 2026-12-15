"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NO_MEDIR } from "@/lib/no-medir";

/** Aviso al recuento propio (sin cookies ni identificadores). No cuenta navegadores automáticos ni los excluidos. */
function avisar(ruta: string, cuerpo?: string) {
  try {
    if (navigator.webdriver || localStorage.getItem(NO_MEDIR) === "1") return;
  } catch {
    /* sin almacenamiento: se cuenta igual */
  }
  navigator.sendBeacon?.(ruta, cuerpo);
}

/** De dónde llega la visita: el `utm_source` del enlace o el dominio de la página anterior. Nunca la dirección entera. */
function origen(): string {
  const p = new URLSearchParams(window.location.search);
  let de = p.get("utm_source") ?? "";
  if (!de && document.referrer) de = new URL(document.referrer).hostname.replace(/^www\./, "");
  const limpio = (t: string) => t.toLowerCase().replace(/[^a-z0-9.\-]/g, "");
  // Con campaña (el canal de Telegram, la guía anunciada…) se guarda como «origen_campaña».
  const campana = limpio(p.get("utm_campaign") ?? "");
  return `${limpio(de) || "directo"}${campana ? `_${campana}` : ""}`.slice(0, 60);
}

/** Aplica `?medir=no|si` y dice si este navegador está excluido. Renueva la cookie en cada visita. */
function excluido(): boolean {
  const pedido = new URLSearchParams(window.location.search).get("medir");
  try {
    if (pedido === "no") localStorage.setItem(NO_MEDIR, "1");
    if (pedido === "si") localStorage.removeItem(NO_MEDIR);
    const si = localStorage.getItem(NO_MEDIR) === "1";
    document.cookie = `${NO_MEDIR}=1; path=/; max-age=${si ? 63072000 : 0}; samesite=lax; secure`;
    return si;
  } catch {
    return false;
  }
}

export function Analitica() {
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const fuera = excluido();
    const pedido = new URLSearchParams(window.location.search).get("medir");
    const mensaje =
      pedido === "no"
        ? fuera
          ? "Este navegador ya no cuenta en las estadísticas."
          : "No se pudo guardar: este navegador sigue contando."
        : pedido === "si"
          ? "Este navegador vuelve a contar en las estadísticas."
          : "";
    // Fuera del cuerpo del efecto: el aviso depende de lo que hay en el navegador.
    if (mensaje) queueMicrotask(() => setAviso(mensaje));
  }, []);

  const ruta = usePathname();
  const primera = useRef(true);

  useEffect(() => {
    // Página vista, un instante después para que `?medir=no` ya esté aplicado.
    // «Entrada» = primera página de la visita y se llega desde fuera de la web.
    const t = setTimeout(() => {
      const entrada = primera.current && !document.referrer.startsWith(window.location.origin);
      primera.current = false;
      avisar("/api/visita", `${ruta}\n${entrada ? `entrada:${origen()}` : ""}`);
      const busqueda = ruta === "/buscar" ? new URLSearchParams(window.location.search).get("q")?.trim().toLowerCase().slice(0, 60) : "";
      if (busqueda) avisar("/api/visita", `/buscar/${encodeURIComponent(busqueda).replace(/[!'()*~]/g, "")}\n`);
    }, 300);
    return () => clearTimeout(t);
  }, [ruta]);

  useEffect(() => {
    // Clic en «Ver en Amazon» o «Añadir a la cesta»: se anota en el recuento propio (sin cookies).
    const alPulsar = (e: MouseEvent) => {
      const enlace = (e.target as Element | null)?.closest?.("a[data-ir-slug]") as HTMLAnchorElement | null;
      // Pulsado de verdad (no por un programa) con el botón principal o, en auxclick, con el central.
      if (!enlace || !e.isTrusted || e.button !== (e.type === "auxclick" ? 1 : 0)) return;
      const cesta = enlace.dataset.irTipo === "cesta";
      avisar(`/api/clic/${enlace.dataset.irSlug}?tipo=${cesta ? "cesta" : "ir"}`);
    };
    document.addEventListener("click", alPulsar);
    document.addEventListener("auxclick", alPulsar);
    return () => {
      document.removeEventListener("click", alPulsar);
      document.removeEventListener("auxclick", alPulsar);
    };
  }, []);

  if (aviso) {
    return (
      <p role="status" className="fixed inset-x-0 bottom-0 z-50 border-t border-borde bg-superficie px-4 py-4 text-center text-sm font-medium text-texto shadow-2xl">
        {aviso}
      </p>
    );
  }

  return null;
}

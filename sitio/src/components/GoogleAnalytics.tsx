"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";

/** Google Analytics 4 con modo de consentimiento: no guarda cookies hasta que aceptas (como Chollesla y Recetas). */
export const GA_ID = "G-MRFKJSF4E8";
const CLAVE = "chollovoltio-cookies";

type Eleccion = "si" | "no";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Va en <head> antes de cargar gtag.js: todo denegado por defecto, salvo que el navegador ya aceptara. */
export const SCRIPT_CONSENTIMIENTO = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;var c="denied";try{if(localStorage.getItem("${CLAVE}")==="si")c="granted"}catch(e){}gtag("consent","default",{analytics_storage:c,ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",wait_for_update:500});gtag("js",new Date());gtag("config","${GA_ID}");`;

function guardar(e: Eleccion) {
  try {
    localStorage.setItem(CLAVE, e);
  } catch {
    /* sin almacenamiento: vale solo para esta visita */
  }
  window.gtag?.("consent", "update", { analytics_storage: e === "si" ? "granted" : "denied" });
}

/** Carga gtag.js y muestra el aviso de cookies hasta que se elige. */
export function GoogleAnalytics() {
  const [ver, setVer] = useState(false);

  useEffect(() => {
    let elegido: string | null = null;
    try {
      elegido = localStorage.getItem(CLAVE);
    } catch {
      /* sin almacenamiento */
    }
    if (elegido !== "si" && elegido !== "no") queueMicrotask(() => setVer(true));
    const abrir = () => setVer(true);
    window.addEventListener("abrir-cookies", abrir);
    return () => window.removeEventListener("abrir-cookies", abrir);
  }, []);

  const elegir = (e: Eleccion) => {
    guardar(e);
    setVer(false);
  };

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      {ver && (
        <div
          role="dialog"
          aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border border-borde bg-superficie p-4 text-sm shadow-lg sm:flex-row sm:items-center"
        >
          <p className="flex-1 text-texto-suave">
            Usamos cookies de Google Analytics para saber qué páginas se visitan y mejorar la web. Solo si aceptas.{" "}
            <Link href="/cookies" className="font-medium text-texto underline">Más información</Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => elegir("no")} className="rounded-lg border border-borde px-3 py-2 font-medium hover:border-verde-boton">
              Rechazar
            </button>
            <button type="button" onClick={() => elegir("si")} className="rounded-lg bg-verde-boton px-3 py-2 font-bold text-white">
              Aceptar
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Enlace para volver a abrir el aviso (pie de página y política de cookies). */
export function CambiarCookies({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("abrir-cookies"))} className={className}>
      Configurar cookies
    </button>
  );
}

import { TEXTO_REVISION } from "@/datos/chollos";

/** Fecha y hora de los precios de una lista, con el aviso completo de Amazon a un toque (está en el pie, en todas las páginas). */
export function SelloPrecio() {
  return (
    <p className="text-xs text-texto-suave">
      Precios de Amazon.es del {TEXTO_REVISION} (hora peninsular).{" "}
      <a href="#aviso-precios" className="underline hover:text-texto">
        Detalles
      </a>
    </p>
  );
}

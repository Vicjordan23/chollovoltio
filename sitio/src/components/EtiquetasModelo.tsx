import Link from "@/components/Enlace";
import { etiquetasDe } from "@/core";
import { MODELOS_WEB } from "@/core/modelos";

// Un color por marca, para reconocerlas de un vistazo.
const COLORES: Record<string, string> = {
  "kia-ev3": "bg-[#05141f] text-white ring-1 ring-white/30",
  "byd-dolphin-surf": "bg-[#1d5fd6] text-white",
  "byd-atto-2": "bg-[#1d4ed8] text-white",
  "byd-seal": "bg-[#2563eb] text-white",
  "leapmotor-b10": "bg-[#0f766e] text-white",
  "renault-5-e-tech": "bg-[#ffc21a] text-black",
  universal: "bg-[#3b4a66] text-white",
};

/** Cuadros de colores con los modelos para los que vale el producto (o «Cualquier coche»). */
export function EtiquetasModelo({ modelos, className = "" }: { modelos: string; className?: string }) {
  const etiquetas = etiquetasDe(modelos);
  return (
    <ul aria-label="Compatible con" className={`flex flex-wrap gap-1.5 ${className}`}>
      {etiquetas.map((e) => {
        const clase = `block rounded px-2 py-1 text-xs font-bold leading-5 sm:text-sm ${COLORES[e.id] ?? "bg-[#3b4a66] text-white"}`;
        return (
          <li key={e.id}>
            {e.modelo && MODELOS_WEB.some((m) => m.id === e.modelo) ? (
              <Link href={`/modelo/${e.modelo}`} className={`${clase} hover:brightness-110`}>
                {e.texto}
              </Link>
            ) : (
              <span className={clase}>{e.texto}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

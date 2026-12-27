"use client";

import Link from "@/components/Enlace";
import { useRouter } from "next/navigation";

const BOTON = "rounded-full border-2 border-verde-boton px-4 py-2 text-sm font-bold";

/** «Volver atrás» y «Portada», bien visibles arriba y abajo de categorías y guías. */
export function Volver() {
  const router = useRouter();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} className={`${BOTON} text-verde-boton hover:bg-verde-boton hover:text-white`}>
        ← Volver atrás
      </button>
      <Link href="/" className={`${BOTON} bg-verde-boton text-white hover:bg-verde-boton-hover`}>
        🏠 Ir a la portada
      </Link>
    </div>
  );
}

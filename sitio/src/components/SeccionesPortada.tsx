import Link from "@/components/Enlace";
import { Seccion } from "@/components/Seccion";
import { SECCIONES, TITULO_SECCIONES } from "@/lib/secciones";

/** Accesos a las páginas «Para…», a la vista en la portada. */
export function SeccionesPortada() {
  return (
    <Seccion id="secciones" icono="🧭" titulo={TITULO_SECCIONES} color="#0f5f66">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] sm:gap-3">
        {SECCIONES.map((s) => (
          <li key={s.slug}>
            <Link href={`/para/${s.slug}`} className="tarjeta-viva flex h-full items-center gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-3 hover:border-verde-boton">
              <span aria-hidden className="text-2xl sm:text-3xl">{s.icono}</span>
              <span className="text-sm font-semibold sm:text-base">{s.nombre}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

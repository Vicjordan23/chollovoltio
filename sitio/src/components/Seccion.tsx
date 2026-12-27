import Link from "@/components/Enlace";
import type { CSSProperties, ReactNode } from "react";

interface Datos {
  id?: string;
  icono: string;
  titulo: ReactNode;
  /** Color de la cabecera: oscuro, porque el título va en blanco. */
  color: string;
  enlace?: { href: string; texto: string };
  children: ReactNode;
}

/** Sección de la web en su propio recuadro de color, con icono y título grande (estilos en app/secciones.css). */
export function Seccion({ id, icono, titulo, color, enlace, children }: Datos) {
  return (
    <section id={id} className="seccion" style={{ "--c": color } as CSSProperties}>
      <div className="seccion-cabecera">
        <h2>
          <span aria-hidden className="seccion-icono">
            {icono}
          </span>
          <span>{titulo}</span>
        </h2>
        {enlace &&
          (enlace.href.startsWith("http") ? (
            <a href={enlace.href} target="_blank" rel="noopener">
              {enlace.texto}
            </a>
          ) : (
            <Link href={enlace.href}>{enlace.texto}</Link>
          ))}
      </div>
      <div className="seccion-cuerpo">{children}</div>
    </section>
  );
}

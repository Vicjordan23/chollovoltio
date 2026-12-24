import { FUENTE_FICHAS } from "@/lib/fichas";

/** De dónde salen los datos de los coches y qué hay que comprobar. */
export function FuenteFicha() {
  return (
    <p className="ancho-texto text-sm text-texto-suave">
      Datos de{" "}
      <a href={FUENTE_FICHAS.url} target="_blank" rel="noopener" className="text-verde-boton hover:underline">{FUENTE_FICHAS.nombre}</a>, consultados el {FUENTE_FICHAS.fecha}. La autonomía real es una estimación suya, no una prueba nuestra. El equipamiento
      cambia según la versión y el año: confirma lo importante en la ficha de tu coche.
    </p>
  );
}

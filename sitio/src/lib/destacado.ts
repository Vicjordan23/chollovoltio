/** Página que se destaca en la cabecera y en la portada. Se cambia aquí según la temporada. */
export interface Destacado {
  ruta: string;
  titulo: string;
}

export const DESTACADO: Destacado = { ruta: "/guias/regalos-para-coche-electrico", titulo: "Regalos para un coche eléctrico" };

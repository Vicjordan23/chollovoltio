// Artículos de reserva (22/12/2026, Vic: «que no haya días sin publicar»). Los días en que Gemini responde bien se guardan
// hasta RESERVA artículos ya comprobados; el día que no se puede escribir ninguno, sale uno de esos.

export const RESERVA = 3;
/** Primero se publican estos; a partir de ahí, si la reserva está incompleta, el siguiente se guarda. */
export const ANTES = 2;

/** ¿El artículo que se acaba de escribir se guarda en vez de publicarse? */
export const vaALaReserva = (publicadosHoy, enReserva) => publicadosHoy >= ANTES && enReserva < RESERVA;

/**
 * Saca de la reserva el primer artículo que sigue valiendo: sus productos siguen en el catálogo y su slug está libre.
 * Los que ya no valen se quitan. Modifica `reserva`; devuelve el artículo (sin fecha) o null.
 */
export function sacarDeReserva(reserva, { enCatalogo, slugsUsados }) {
  while (reserva.length) {
    const g = reserva.shift();
    if (!slugsUsados.has(g.slug) && g.comparativa.slugs.every((s) => enCatalogo.has(s))) return g;
  }
  return null;
}

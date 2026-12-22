/**
 * Marca del producto para los datos estructurados (22/12/2026). Solo marcas conocidas y solo si el título de la tienda
 * empieza por ella: así no se confunde con «compatible con Makita». Si no está clara, no se dice ninguna.
 */
const MARCAS = [
  "MOTOS", "GAFAT", "LISEN", "3W", "FROGUM", "ELMASLINE", "Mossa", "LUWU", "GONEO", "Miracase", "FORTEM", "ECOZEN", "Spigen", "HOVVIDA", "AstroAI", "Enerfero", "GKU", "iZEEKER", "WOLFANG", "GRIFEMA", "Coolpow", "UGREEN", "RydRoad", "URAQT", "Oasser", "ETENWOLF", "Cecotec", "SERVOMASTER", "Bosch", "REDTIGER", "70mai", "DDPAI", "INIU", "Anker", "kwmobile", "ATHLON", "NOCO", "Baseus", "HIBRON", "R3Di", "KITBEZN",
];

const POR_NOMBRE = new Map(MARCAS.map((m) => [m.toLowerCase(), m]));

export function marcaDe(titulo: string): string | null {
  const primera = titulo.trim().split(/[\s,;:®™]+/)[0] ?? "";
  return POR_NOMBRE.get(primera.toLowerCase().replace("karcher", "kärcher")) ?? null;
}

/**
 * Datos y cuentas de la calculadora de carga (23/12/2026). Batería útil y potencia máxima en alterna de cada versión,
 * consultadas en ev-database.org el 23/12/2026. `fases` = fases que usa el cargador de a bordo.
 * Al añadir un coche: la batería ÚTIL (no la total) y la potencia de serie, no la opcional.
 */
export interface CocheCarga {
  id: string;
  nombre: string;
  kwh: number;
  kwAC: number;
  fases: 1 | 3;
  /** Página del modelo en la web, si la hay. */
  modelo?: string;
}

export const FECHA_COCHES = "23 de diciembre de 2026";
export const FUENTE_COCHES = "https://ev-database.org/";

const tri = (id: string, nombre: string, kwh: number, modelo?: string): CocheCarga => ({ id, nombre, kwh, kwAC: 11, fases: 3, modelo });
const mono = (id: string, nombre: string, kwh: number, kwAC: number, modelo?: string): CocheCarga => ({ id, nombre, kwh, kwAC, fases: 1, modelo });

export const COCHES_CARGA: CocheCarga[] = [
  tri("byd-atto-2-51", "BYD Atto 2 (51,1 kWh)", 51.1, "byd-atto-2"),
  tri("byd-atto-2-65", "BYD Atto 2 (64,8 kWh)", 64.8, "byd-atto-2"),
  tri("byd-atto-3", "BYD Atto 3 (60,5 kWh)", 60.5, "byd-atto-3"),
  tri("byd-atto-3-evo", "BYD Atto 3 Evo (74,8 kWh)", 74.8, "byd-atto-3"),
  tri("byd-dolphin-surf-30", "BYD Dolphin Surf Active (30 kWh)", 30, "byd-dolphin-surf"),
  tri("byd-dolphin-surf-43", "BYD Dolphin Surf Boost y Comfort (43,2 kWh)", 43.2, "byd-dolphin-surf"),
  tri("byd-seal-61", "BYD Seal Comfort (61,4 kWh)", 61.4, "byd-seal"),
  tri("byd-seal-82", "BYD Seal Design y Excellence (82,5 kWh)", 82.5, "byd-seal"),
  mono("citroen-e-c3-30", "Citroën ë-C3 Urban Range (29,8 kWh)", 29.8, 7.4, "citroen-e-c3"),
  mono("citroen-e-c3-44", "Citroën ë-C3 (43,8 kWh)", 43.8, 7.4, "citroen-e-c3"),
  tri("cupra-raval-37", "Cupra Raval (37,5 kWh)", 37.5, "cupra-raval"),
  tri("cupra-raval-52", "Cupra Raval (51,7 kWh)", 51.7, "cupra-raval"),
  tri("deepal-s05", "Deepal S05 (68 kWh)", 68, "deepal-s05"),
  mono("geely-e2-35", "Geely E2 (35,4 kWh)", 35.4, 6.6, "geely-e2"),
  mono("geely-e2-47", "Geely E2 (47,1 kWh)", 47.1, 6.6, "geely-e2"),
  tri("kia-ev2-42", "Kia EV2 (41 kWh)", 41, "kia-ev2"),
  tri("kia-ev2-61", "Kia EV2 (58 kWh)", 58, "kia-ev2"),
  tri("kia-ev3-58", "Kia EV3 Standard Range (55 kWh)", 55, "kia-ev3"),
  tri("kia-ev3-81", "Kia EV3 Long Range (78 kWh)", 78, "kia-ev3"),
  tri("leapmotor-b05-56", "Leapmotor B05 (55 kWh)", 55, "leapmotor-b05"),
  tri("leapmotor-b05-67", "Leapmotor B05 (65 kWh)", 65, "leapmotor-b05"),
  tri("leapmotor-b10-61", "Leapmotor B10 (59 kWh)", 59, "leapmotor-b10"),
  tri("leapmotor-b10-67", "Leapmotor B10 (65 kWh)", 65, "leapmotor-b10"),
  mono("leapmotor-t03", "Leapmotor T03 (36 kWh)", 36, 6.6, "leapmotor-t03"),
  tri("mercedes-cla-200", "Mercedes CLA 200 (58 kWh)", 58, "mercedes-cla"),
  tri("mercedes-cla-250", "Mercedes CLA 250+ (85 kWh)", 85, "mercedes-cla"),
  tri("renault-5-40", "Renault 5 E-Tech (40 kWh)", 40, "renault-5-e-tech"),
  tri("renault-5-52", "Renault 5 E-Tech (52 kWh)", 52, "renault-5-e-tech"),
  tri("skoda-elroq-60", "Skoda Elroq 60 (58 kWh)", 58, "skoda-elroq"),
  tri("skoda-elroq-85", "Skoda Elroq 85 (77 kWh)", 77, "skoda-elroq"),
  tri("toyota-c-hr-58", "Toyota C-HR+ (54 kWh)", 54, "toyota-c-hr"),
  tri("toyota-c-hr-77", "Toyota C-HR+ (72 kWh)", 72, "toyota-c-hr"),
  tri("volkswagen-id-4-pure", "Volkswagen ID.4 Pure (58 kWh)", 58, "volkswagen-id-4"),
  tri("volkswagen-id-4-pro", "Volkswagen ID.4 Pro (77 kWh)", 77, "volkswagen-id-4"),
  tri("volvo-ex30-49", "Volvo EX30 (49 kWh)", 49, "volvo-ex30"),
  tri("volvo-ex30-65", "Volvo EX30 Long Range (65 kWh)", 65, "volvo-ex30"),
  tri("xpeng-g6-68", "Xpeng G6 Standard Range (67,8 kWh)", 67.8, "xpeng-g6"),
  tri("xpeng-g6-80", "Xpeng G6 Long Range (80 kWh)", 80, "xpeng-g6"),
];

export interface PuntoCarga {
  id: string;
  nombre: string;
  fases: 1 | 3;
  amperios: number;
}

export const PUNTOS: PuntoCarga[] = [
  { id: "schuko", nombre: "Enchufe normal, 10 A", fases: 1, amperios: 10 },
  { id: "mono16", nombre: "Punto monofásico, 16 A (3,7 kW)", fases: 1, amperios: 16 },
  { id: "mono32", nombre: "Punto monofásico, 32 A (7,4 kW)", fases: 1, amperios: 32 },
  { id: "tri16", nombre: "Punto trifásico, 16 A (11 kW)", fases: 3, amperios: 16 },
  { id: "tri32", nombre: "Punto trifásico, 32 A (22 kW)", fases: 3, amperios: 32 },
];

/** Parte de la energía que se pierde al cargar en alterna (aproximada, se avisa en la página). */
export const PERDIDAS = 0.1;

/** kW reales: manda lo menor entre el coche y las fases y amperios que comparten coche y punto. */
export function potenciaReal(coche: Pick<CocheCarga, "kwAC" | "fases">, punto: Pick<PuntoCarga, "fases" | "amperios">): number {
  return Math.min(coche.kwAC, (Math.min(coche.fases, punto.fases) * punto.amperios * 230) / 1000);
}

/** kWh que salen del contador para subir la batería de un porcentaje a otro. */
export function energiaDeRed(kwh: number, desde: number, hasta: number): number {
  return (kwh * Math.max(0, hasta - desde)) / 100 / (1 - PERDIDAS);
}

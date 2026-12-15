import { CHOLLOS, ULTIMA_REVISION, type CholloOficial } from "@/datos/chollos";
import datos from "@/datos/ofertas.json";

/** Descuento real de hoy: precio anterior visto (por Amazon o por nosotros) o PVPR que indica Amazon. */
export interface Oferta {
  asin: string;
  ahora: number;
  antes: number;
  pct: number;
  ref: string;
  flash: boolean;
}

const { f, items } = datos as { f: string; items: Oferta[] };
const porId = new Map(CHOLLOS.map((c) => [c.id, c]));

/** En el orden del agente (el mejor primero). Vacío si los precios son más nuevos que los chollos. */
export const OFERTAS_HOY: { oferta: Oferta; chollo: CholloOficial }[] =
  f >= ULTIMA_REVISION
    ? items.flatMap((oferta) => {
        const chollo = porId.get(oferta.asin);
        return chollo && chollo.precioTienda === oferta.ahora ? [{ oferta, chollo }] : [];
      })
    : [];

export const FECHA_OFERTAS = f;

export const ofertaDe = (id: string) => OFERTAS_HOY.find((x) => x.chollo.id === id)?.oferta;

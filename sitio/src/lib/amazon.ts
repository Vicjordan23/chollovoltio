/**
 * Cesta de Amazon (08/12/2026): el formulario oficial de Amazon para añadir productos a la cesta con el tag de afiliado.
 * Es un enlace directo a amazon.es (sin ocultar), como exige el acuerdo de afiliados. Añadir a la cesta desde aquí
 * guarda la atribución de esos productos aunque la compra se haga días después.
 */
import { AFILIADO } from "@/core";

/** 15/12/2026: sale del único punto de configuración (core/afiliado.ts). Antes estaba fija la etiqueta de Chollesla. */
export const TAG_AMAZON = AFILIADO.amazonTag;

export function urlCestaAmazon(asins: string[]): string {
  const p = new URLSearchParams({ AssociateTag: TAG_AMAZON });
  asins.forEach((a, i) => {
    p.set(`ASIN.${i + 1}`, a);
    p.set(`Quantity.${i + 1}`, "1");
  });
  return `https://www.amazon.es/gp/aws/cart/add.html?${p}`;
}

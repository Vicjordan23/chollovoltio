/**
 * Cesta de Amazon (08/12/2026): el formulario oficial de Amazon para añadir productos a la cesta con el tag de afiliado.
 * Es un enlace directo a amazon.es (sin ocultar), como exige el acuerdo de afiliados. Añadir a la cesta desde aquí
 * guarda la atribución de esos productos aunque la compra se haga días después.
 */
export const TAG_AMAZON = "teslaweb-21"; // 09/12/2026: un ID de seguimiento por red; la web usa teslaweb-21

export function urlCestaAmazon(asins: string[]): string {
  const p = new URLSearchParams({ AssociateTag: TAG_AMAZON });
  asins.forEach((a, i) => {
    p.set(`ASIN.${i + 1}`, a);
    p.set(`Quantity.${i + 1}`, "1");
  });
  return `https://www.amazon.es/gp/aws/cart/add.html?${p}`;
}

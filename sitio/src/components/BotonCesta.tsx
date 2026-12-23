import { urlCestaAmazon } from "@/lib/amazon";
import { atributosSalida } from "@/lib/salida";

/** También la usa el botón de los kits. */
export const CLASE_CESTA = "btn-cesta inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-black bg-[#FFA41C] text-center font-bold text-black hover:bg-[#FA8900]";

/** Carrito dibujado (el emoji 🛒 sale de colores y no se puede teñir de negro). */
export const Carrito = () => (
  <svg aria-hidden className="shrink-0" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="20" r="1.4" fill="currentColor" />
    <circle cx="18" cy="20" r="1.4" fill="currentColor" />
    <path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7H6" />
  </svg>
);

/** «Añadir a la cesta» junto a un enlace de compra. Solo se pinta si ese enlace es un producto de amazon.es. */
export function BotonCesta({
  compra,
  slug,
  titulo,
  className = "px-3 py-2 text-sm",
  texto = "🛒 A la cesta",
}: {
  compra: string | null | undefined;
  slug: string;
  titulo: string;
  className?: string;
  texto?: string;
}) {
  const asin = /amazon\.es\/dp\/([A-Z0-9]{10})/.exec(compra ?? "")?.[1];
  if (!asin) return null;
  return (
    <a href={urlCestaAmazon([asin])} rel="sponsored nofollow noopener" target="_blank" {...atributosSalida(slug, titulo, "amazon", true)} className={`${CLASE_CESTA} ${className}`}>
      <Carrito />
      {texto.replace(/^🛒\s*/, "")}
    </a>
  );
}

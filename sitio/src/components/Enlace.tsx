import type { ComponentProps } from "react";

// Enlace normal entre páginas (02/01/2027). Las páginas se sirven como archivos fijos, que Cloudflare no cobra ni limita
// (paginas-fijas.mjs). El enlace de Next pediría cada página por segunda vez para la navegación interna, y antes la pedía
// por adelantado: entre 50 y 75 peticiones por página vista (27/12/2026). No importar `next/link` en la web.
export default function Enlace({ href, prefetch, ...resto }: Omit<ComponentProps<"a">, "href"> & { href: string; prefetch?: boolean }) {
  void prefetch;
  return <a href={href} {...resto} />;
}

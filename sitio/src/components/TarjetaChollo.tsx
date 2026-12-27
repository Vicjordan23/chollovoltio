import Image from "next/image";
import Link from "@/components/Enlace";
import { aplicarAfiliado, formatoEuros, porcentajeAhorro, precioFinal, TIENDAS, urlFoto } from "@/core";
import { Compartir, CopiarCodigo } from "@/components/AccionesChollo";
import { EtiquetasModelo } from "@/components/EtiquetasModelo";
import { atributosSalida, enlaceSalida } from "@/lib/salida";
import { AvisoPrecio } from "@/components/AvisoPrecio";
import { AvisoUrgencia } from "@/components/AvisoUrgencia";
import { urlCestaAmazon } from "@/lib/amazon";

/** «2026-12-09» → «9 dic» (sin importar el catálogo entero en componentes de cliente). */
const fechaRevision = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return a && m && d ? new Date(Date.UTC(a, m - 1, d, 12)).toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" }) : iso;
};

export interface DatosChollo {
  slug: string;
  titulo: string;
  modelos: string;
  /** Descripción corta (se recorta a 2 líneas). */
  descripcion?: string;
  /** Enlace a la tienda tal como llega (la tarjeta pone el afiliado de Vic). */
  enlace: string;
  /** Foto real del producto (Amazon o Shopify). */
  foto?: string | null;
  /** Precio en tienda en céntimos, antes del código de descuento. */
  precioTienda: number;
  desde?: boolean;
  /** Fecha del precio, ISO (aaaa-mm-dd). */
  fecha: string;
  hora?: string;
  oficial?: boolean;
  /** Enlace de afiliado generado por la tienda (si la tienda lo da). */
  enlaceAfiliado?: string;
  /** Alias del autor (chollos de la comunidad). */
  autor?: string | null;
  /** Ruta de la ficha (por defecto /chollo/<slug>; los de la comunidad, /c/<slug>). */
  ruta?: string;
  /** Rebaja en Amazon: precio de referencia (anterior o recomendado) que da la tienda, en céntimos. */
  bajada?: { antes: number };
  /** Descuento real de Amazon: precio anterior (céntimos) y porcentaje. */
  rebaja?: { antes: number; pct: number };
  /** Aviso real de Amazon: pocas unidades u oferta flash. */
  urgencia?: { pocas: boolean; mensaje?: string; flash: boolean; fin?: string };
}


/** Descripciones de plantilla sin información: no se pintan. */
const GENERICA = /^.{0,30}$/;

export function IconoCesta({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
      <circle cx="9" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

/** Ficha oscura horizontal: foto en panel blanco a la izquierda; temperatura, título, precio, tienda y botón a la derecha. */
export function TarjetaChollo({ chollo, prioridad = false }: { chollo: DatosChollo; prioridad?: boolean }) {
  const enlace = aplicarAfiliado(chollo.enlace);
  const salida = enlaceSalida(chollo.slug, enlace, chollo.enlaceAfiliado);
  const tienda = enlace.estado === "ok" && enlace.tienda ? TIENDAS[enlace.tienda] : null;
  const final = precioFinal(chollo.precioTienda, tienda?.id ?? null);
  const ahorro = porcentajeAhorro(final, chollo.precioTienda) || (chollo.rebaja?.pct ?? 0);
  const antes = final < chollo.precioTienda ? chollo.precioTienda : chollo.rebaja?.antes;
  const foto = urlFoto(chollo.foto);
  const ficha = chollo.ruta ?? `/chollo/${chollo.slug}`;
  const asin = tienda?.id === "amazon" ? /\/dp\/([A-Z0-9]{10})/.exec(chollo.enlace)?.[1] : undefined;

  return (
    <article className="tarjeta-viva flex flex-col gap-3 rounded border border-ficha-borde bg-ficha p-3 text-ficha-texto sm:flex-row sm:gap-5 sm:p-4">
      <Link
        href={ficha}
        tabIndex={-1}
        aria-hidden
        className="relative h-48 w-full shrink-0 overflow-hidden rounded-sm bg-white sm:h-auto sm:min-h-52 sm:w-52 sm:self-stretch"
      >
        {foto && (
          <Image src={foto} alt={chollo.titulo} fill priority={prioridad} sizes="(max-width: 640px) 100vw, 208px" className="object-contain p-2" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-2.5">
        <div className="flex items-center justify-end gap-2">
          <AvisoPrecio fecha={chollo.fecha} />
        </div>

        <h2 className="line-clamp-2 text-base font-bold leading-snug sm:text-xl">
          <Link href={ficha} className="hover:underline">
            {chollo.titulo}
          </Link>
        </h2>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ficha-suave">
          <span className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-ficha-precio tabular-nums sm:text-3xl">
              {chollo.desde && <span className="text-sm font-medium">Desde </span>}
              {formatoEuros(final)}
            </span>
            {antes && <span className="text-sm line-through sm:text-base">{formatoEuros(antes)}</span>}
          </span>
          {ahorro > 0 && <span className="rounded-md bg-ficha-descuento px-1.5 py-0.5 text-sm font-bold text-ficha-descuento-texto sm:text-base">-{ahorro}%</span>}
          {chollo.bajada && (
            <span title={`Precio de referencia de Amazon: ${formatoEuros(chollo.bajada.antes)}`} className="insignia-late rounded-md bg-[#15803d] px-1.5 py-0.5 text-sm font-bold text-white">
              ↓ {formatoEuros(chollo.bajada.antes - chollo.precioTienda)} menos
            </span>
          )}
          {tienda && (
            <>
              <span className="hidden h-6 w-px bg-ficha-borde sm:block" aria-hidden />
              <span>
                Disponible en <strong className="font-bold text-ficha-texto">{tienda.nombre}</strong>
              </span>
            </>
          )}
          {!chollo.oficial && chollo.autor && (
            <span>
              <span className="hidden sm:inline">Compartido por</span>{" "}
              <Link href={`/u/${chollo.autor}`} className="font-bold text-ficha-texto hover:underline">
                @{chollo.autor}
              </Link>
            </span>
          )}
          {chollo.oficial && (
            <span className="flex items-center gap-1.5">
              <Image src="/logo-96.png" alt="" width={22} height={22} unoptimized className="rounded-full" />
              <span className="hidden sm:inline">Compartido por</span> <strong className="font-bold text-ficha-texto">Chollo Voltio</strong>
            </span>
          )}
        </div>

        {chollo.modelos && <EtiquetasModelo modelos={chollo.modelos} />}
        {chollo.urgencia && <AvisoUrgencia u={chollo.urgencia} />}

        {chollo.descripcion && !GENERICA.test(chollo.descripcion.trim()) && (
          <p className="line-clamp-2 hidden text-[15px] leading-relaxed text-ficha-suave sm:block">{chollo.descripcion}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-4">
            <Compartir ruta={ficha} titulo={chollo.titulo} />
          </div>
          <div className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-2 sm:w-auto">
            {tienda?.codigo && <CopiarCodigo codigo={tienda.codigo} />}
            {asin && (
              <a
                href={urlCestaAmazon([asin])}
                rel="sponsored nofollow noopener"
                target="_blank"
                {...atributosSalida(chollo.slug, chollo.titulo, "amazon", true)}
                title="Lo añade a tu cesta de Amazon y decides después"
                className="btn-reclamo order-first flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded bg-[#FFA41C] px-4 py-3.5 text-base font-extrabold text-black hover:bg-[#FA8900] sm:order-none sm:w-auto sm:py-3"
              >
                <IconoCesta />
                A la cesta
              </a>
            )}
            {asin && <span className="order-first w-full text-center text-xs text-ficha-suave sm:order-none sm:w-auto sm:text-left">Precio de Amazon del {fechaRevision(chollo.fecha)}{chollo.hora && ` a las ${chollo.hora}`} · <a href="#aviso-precios" className="underline">Detalles</a></span>}
            {salida && (
              <a
                href={salida}
                rel="sponsored nofollow noopener"
                target="_blank"
                {...atributosSalida(chollo.slug, chollo.titulo, tienda?.id ?? null)}
                className="btn-reclamo flex shrink-0 items-center gap-2 whitespace-nowrap rounded bg-ficha-boton px-5 py-2.5 text-sm font-extrabold text-white hover:bg-ficha-boton-hover sm:px-6 sm:py-3 sm:text-base"
              >
                Ver en Amazon
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

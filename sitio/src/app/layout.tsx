import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Enlace";
import { Barlow, Inter, Rajdhani } from "next/font/google";
import { TEXTO_REVISION } from "@/datos/chollos";
import { AVISO_AMAZON, MODELOS_WEB } from "@/core";
import { BuscadorInstantaneo } from "@/components/BuscadorInstantaneo";
import { Analitica } from "@/components/Analitica";
import { AvisoSalida } from "@/components/AvisoSalida";
import { CambiarCookies, GoogleAnalytics, SCRIPT_CONSENTIMIENTO } from "@/components/GoogleAnalytics";
import { Suspense } from "react";
import { CierraMenus } from "@/components/CierraMenus";
import { SCRIPT_TEMA, SelectorTema } from "@/components/SelectorTema";
import { INDEXAR, SITIO } from "@/lib/sitio";
import { OG_POR_DEFECTO } from "@/lib/seo";
import "./globals.css";
import "./movimiento.css";
import "./secciones.css";
import "./ancho.css";
import { TELEGRAM, TELEGRAM_NOMBRE } from "@/lib/telegram";
import { SoloSitio } from "@/components/SoloSitio";
import { MenuLateral } from "@/components/MenuLateral";
import { MENU_LATERAL, SECCIONES, TITULO_SECCIONES } from "@/lib/secciones";
import { LoMasBuscado } from "@/components/LoMasBuscado";

// Tipografías: títulos y logo en Rajdhani, menús en Barlow y texto en Inter.
const cuerpo = Inter({ variable: "--font-cuerpo", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const display = Rajdhani({ variable: "--font-display-next", subsets: ["latin"], weight: ["500", "600", "700"] });
const menu = Barlow({ variable: "--font-menu-next", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: {
    default: "Chollo Voltio · Chollos en accesorios para coche eléctrico",
    template: "%s · Chollo Voltio",
  },
  description:
    "Chollos de accesorios para coche eléctrico en España (Kia, BYD, Renault, Leapmotor y universales) con su precio en Amazon.es, revisado cada día.",
  applicationName: "Chollo Voltio",
  openGraph: { siteName: "Chollo Voltio", locale: "es_ES", type: "website", images: [OG_POR_DEFECTO] },
  twitter: { card: "summary_large_image", images: [OG_POR_DEFECTO] },
  robots: INDEXAR ? undefined : { index: false, follow: false },
  // Pinterest: demuestra que la web es de vic (30/12/2026). No quitar o se pierden los pins automáticos.
  verification: { other: { "p:domain_verify": "246539218ba71e85f0ce356007c1724c" } },
};


const MENU = [
  { href: "/comparativas", texto: "Comparativas" },
  { href: "/buscar?orden=descuento", texto: "Ofertas" },
  { href: "/#chollos-hoy", texto: "Chollos de hoy" },
  { href: "/bajadas-de-precio", texto: "Bajadas" },
  { href: "/chollos-esta-semana", texto: "Esta semana" },
  { href: "/guias", texto: "Guías" },
  { href: "/coches", texto: "Fichas de coches" },
  { href: "/calculadora-carga-coche-electrico", texto: "Calculadora" },
];

const DESPLEGABLE =
  "absolute left-0 top-full z-30 mt-1 flex max-h-[70vh] w-64 flex-col overflow-y-auto rounded-xl border border-borde bg-superficie p-2 shadow-xl";
const ENLACE_MENU = "flex items-center gap-2 rounded px-3 py-2 text-texto hover:bg-fondo hover:text-verde-boton";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-ES" className={`${cuerpo.variable} ${display.variable} ${menu.variable} h-full antialiased`} data-tema="claro" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_CONSENTIMIENTO }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              { "@context": "https://schema.org", "@type": "Organization", name: "Chollo Voltio", url: SITIO, logo: `${SITIO}/logo-512.png`, sameAs: [TELEGRAM] },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Chollo Voltio",
                url: SITIO,
                inLanguage: "es-ES",
              },
            ]).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SoloSitio>
        <a
          href={TELEGRAM}
          target="_blank"
          rel="noopener"
          data-telegram="barra"
          className="flex items-center justify-center gap-3 bg-[#229ED9] px-3 py-2 text-center text-sm font-bold text-white hover:bg-[#1b8bc0] sm:text-base"
        >
          <span>🎁 PDF con los tiempos de carga de tu eléctrico y chollos cada día en Telegram</span>
          <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[#1b6f99]">Unirme gratis</span>
        </a>
        <header className="zona-cabecera relative z-30 border-b-2 border-b-verde-boton bg-superficie">
          <div className="mx-auto flex ancho-web items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Chollo Voltio, inicio">
              <Image src="/logo-96.png" alt="" width={40} height={40} priority />
              <span className="font-display text-xl font-bold uppercase leading-none tracking-normal sm:text-3xl sm:tracking-[0.1em]">
                chollo<span className="rayo-voltio">voltio</span>
              </span>
            </Link>
            <details className="group shrink-0 sm:relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded border border-borde bg-superficie px-2 text-sm font-bold marker:hidden sm:px-4">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                <span className="max-sm:sr-only">Menú</span>
              </summary>
              <div className={DESPLEGABLE}>
                {MENU.map((m) => (
                  <Link key={m.href} href={m.href} className={ENLACE_MENU}>
                    {m.texto}
                  </Link>
                ))}
                <p className="mt-2 border-t border-borde px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-texto-suave">{TITULO_SECCIONES}</p>
                {SECCIONES.map((x) => (
                  <Link key={x.slug} href={`/para/${x.slug}`} className={ENLACE_MENU}>
                    <span aria-hidden>{x.icono}</span> {x.nombre}
                  </Link>
                ))}
                <Link href="/comparativas" className={ENLACE_MENU}>Todas las categorías</Link>
              </div>
            </details>
            <BuscadorInstantaneo className="hidden min-w-0 flex-1 sm:block" />
            <div className="ml-auto flex items-center gap-2 sm:ml-0 sm:gap-3">
              <SelectorTema />
            </div>
          </div>
          <div className="mx-auto ancho-web px-4 pb-3 sm:hidden">
            <BuscadorInstantaneo />
          </div>
          <nav aria-label="Menú principal" className="font-menu mx-auto flex ancho-web gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium text-texto-suave max-sm:hidden">
            <LoMasBuscado />
            {MENU.map((m) => (
              <Link key={m.href} href={m.href} className="shrink-0 hover:text-texto">
                {m.texto}
              </Link>
            ))}
            {MODELOS_WEB.map((m) => (
              <Link key={m.id} href={`/modelo/${m.id}`} className="shrink-0 hover:text-texto">
                {m.nombre}
              </Link>
            ))}
          </nav>
        </header>
        </SoloSitio>

        <div className="flex flex-1 flex-col lg:flex-row">
          <SoloSitio>
            <MenuLateral entradas={MENU_LATERAL} />
          </SoloSitio>
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>

        <SoloSitio>
        <footer className="border-t border-borde bg-superficie px-4 py-6 text-sm text-texto-suave">
          <div className="mx-auto flex ancho-web flex-col gap-2">
            <p>Chollo Voltio no es una web oficial de ninguna marca de coches. Las marcas y modelos se citan solo para indicar la compatibilidad.</p>
            <p id="aviso-precios" className="scroll-mt-28">
              Precios de Amazon.es consultados el {TEXTO_REVISION} (hora peninsular). Los precios y la disponibilidad del producto son precisos en la fecha y hora indicadas y están sujetos a cambios. Se aplicará a la compra el precio y la disponibilidad que aparezcan en Amazon.es en el momento de la compra.
            </p>
            <p>
              Los enlaces a Amazon son de afiliado: Chollo Voltio puede ganar una comisión si compras, sin coste extra para
              ti. {AVISO_AMAZON}
            </p>
            <p>
              Más chollos en nuestro canal de Telegram:{" "}
              <a href={TELEGRAM} target="_blank" rel="noopener" data-telegram="pie" className="font-medium text-texto hover:underline">
                {TELEGRAM_NOMBRE}
              </a>
            </p>
            <nav aria-label="Guías y accesorios" className="flex flex-wrap gap-x-4 gap-y-1">
              {MODELOS_WEB.map((m) => (
                <Link key={m.id} href={`/modelo/${m.id}`} className="hover:text-texto hover:underline">Accesorios {m.nombre}</Link>
              ))}
              <Link href="/chollos-esta-semana" className="hover:text-texto hover:underline">Chollos de esta semana</Link>
              <Link href="/guias" className="hover:text-texto hover:underline">Guías de compra</Link>
              <Link href="/coches" className="hover:text-texto hover:underline">Maletero y medidas de coches eléctricos</Link>
              <Link href="/calculadora-carga-coche-electrico" className="hover:text-texto hover:underline">Calculadora de carga</Link>
              <Link href="/comparativas/cables-tipo-2" className="hover:text-texto hover:underline">Cables Tipo 2</Link>
              <Link href="/comparativas/balizas-v16" className="hover:text-texto hover:underline">Balizas V16</Link>
              <Link href="/guias/regalos-para-coche-electrico" className="hover:text-texto hover:underline">Regalos para un eléctrico</Link>
              <Link href="/como-elegimos" className="hover:text-texto hover:underline">Cómo elegimos los chollos</Link>
            </nav>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/aviso-legal" className="hover:text-texto hover:underline">Aviso legal</Link>
              <Link href="/privacidad" className="hover:text-texto hover:underline">Privacidad</Link>
              <Link href="/cookies" className="hover:text-texto hover:underline">Cookies</Link>
              <CambiarCookies className="hover:text-texto hover:underline" />
            </nav>
          </div>
        </footer>
        <Analitica />
        <AvisoSalida />
        <GoogleAnalytics />
        </SoloSitio>
        <Suspense fallback={null}>
          <CierraMenus />
        </Suspense>
      </body>
    </html>
  );
}

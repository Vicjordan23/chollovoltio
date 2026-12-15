import type { Metadata } from "next";
import { jsonLdColeccion } from "@/core";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Rejilla } from "@/components/Rejilla";
import { CHOLLOS_BAJADOS, formatoFecha, ULTIMA_REVISION } from "@/datos/chollos";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";
import { TELEGRAM } from "@/lib/telegram";

const AMAZON = CHOLLOS_BAJADOS;
const OTRAS = CHOLLOS_BAJADOS.filter((c) => c.tienda !== "amazon");

export const metadata: Metadata = metaPagina({
  titulo: "Bajadas de precio en accesorios para coche eléctrico en Amazon",
  descripcion: `${CHOLLOS_BAJADOS.length} accesorios para coche eléctrico que han bajado de precio en los últimos 30 días, con el precio anterior y la fecha. Revisado el ${formatoFecha(ULTIMA_REVISION)}.`,
  ruta: "/bajadas-de-precio",
});

const PREGUNTAS = [
  {
    pregunta: "¿De dónde sale el precio anterior?",
    respuesta: "De nuestra revisión diaria de precios: guardamos el último precio de cada producto y el que tenía antes. Solo aparece aquí si ha bajado en los últimos 30 días y al menos 0,50 €.",
  },
  {
    pregunta: "¿Puede volver a subir?",
    respuesta: "Sí, los precios cambian a diario, sobre todo en Amazon. Confirma siempre el importe en la tienda antes de pagar.",
  },
];

export default function BajadasDePrecio() {
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Bajadas de precio", ruta: "/bajadas-de-precio" }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/bajadas-de-precio`,
          nombre: "Bajadas de precio en accesorios para coche eléctrico",
          descripcion: "Accesorios para coche eléctrico que han bajado de precio en los últimos 30 días.",
          elementos: CHOLLOS_BAJADOS.slice(0, 30).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <section className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Accesorios para eléctricos que han bajado de precio</h1>
        <p className="text-texto-suave">
          Revisamos los precios cada día. Aquí están los {CHOLLOS_BAJADOS.length} productos que hoy cuestan menos que en la revisión anterior, primero los que más han bajado. Última
          revisión: {formatoFecha(ULTIMA_REVISION)}.
        </p>
        <a href={TELEGRAM} className="w-fit rounded-full border border-verde/40 bg-verde-claro px-4 py-1.5 text-sm font-medium text-verde">
          Recibe las bajadas en Telegram
        </a>
      </section>
      {AMAZON.length > 0 && (
        <>
          <h2 className="text-2xl font-semibold">Bajadas en Amazon</h2>
          <Rejilla chollos={AMAZON} prioridad={3} />
        </>
      )}
      {OTRAS.length > 0 && (
        <>
          <h2 className="text-2xl font-semibold">Bajadas en otras tiendas</h2>
          <Rejilla chollos={OTRAS} />
        </>
      )}
      <Faq preguntas={PREGUNTAS} />
    </main>
  );
}

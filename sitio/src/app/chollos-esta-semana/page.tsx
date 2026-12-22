import type { Metadata } from "next";
import Link from "next/link";
import { jsonLdColeccion } from "@/core";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Rejilla } from "@/components/Rejilla";
import { ahorroDe, CHOLLOS, finalDe, formatoFecha, primeros, ULTIMA_REVISION } from "@/datos/chollos";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";
import { MODELOS_WEB } from "@/core";

const DIAS = 7;
const desde = new Date(Date.parse(ULTIMA_REVISION) - DIAS * 86_400_000).toISOString().slice(0, 10);
/** Solo productos con el precio revisado en los últimos 7 días. */
const recientes = CHOLLOS.filter((c) => c.fecha >= desde);
const MAS_DESCUENTO = primeros(
  recientes.filter((c) => ahorroDe(c) > 0).sort((a, b) => ahorroDe(b) - ahorroDe(a) || finalDe(b) - finalDe(a)),
  18,
);
const BARATOS = primeros(
  recientes.filter((c) => finalDe(c) <= 2000).sort((a, b) => ahorroDe(b) - ahorroDe(a) || finalDe(a) - finalDe(b)),
  18,
);
const MAX_DTO = MAS_DESCUENTO[0] ? ahorroDe(MAS_DESCUENTO[0]) : 0;

export const metadata: Metadata = metaPagina({
  titulo: `Chollos para coche eléctrico esta semana: accesorios con más descuento (${formatoFecha(ULTIMA_REVISION)})`,
  descripcion: `Los accesorios para coche eléctrico con más descuento esta semana y los de menos de 20 €, con el precio de Amazon.es. Precios revisados el ${formatoFecha(ULTIMA_REVISION)}.`,
  ruta: "/chollos-esta-semana",
});

const PREGUNTAS = [
  {
    pregunta: "¿Cómo se eligen los chollos de la semana?",
    respuesta: `Solo entran productos cuyo precio se ha revisado en los últimos ${DIAS} días. Los ordenamos por el descuento real en Amazon.es y, aparte, enseñamos los de menos de 20 € con más descuento. No inventamos ofertas relámpago ni cuentas atrás.`,
  },
  {
    pregunta: "¿Qué descuento es el que se muestra?",
    respuesta:
      "La diferencia entre el precio actual y el precio anterior (o el PVPR) de Amazon.es, o la bajada que hemos visto en la última semana.",
  },
  {
    pregunta: "¿Cada cuánto se actualiza esta página?",
    respuesta: `Los precios se revisan cada día y la página se regenera con ellos. Última revisión: ${formatoFecha(ULTIMA_REVISION)}. Aun así, los precios pueden cambiar: confirma el importe en la tienda antes de pagar.`,
  },
];

export default function ChollosSemana() {
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Chollos de esta semana", ruta: "/chollos-esta-semana" }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/chollos-esta-semana`,
          nombre: "Chollos de esta semana para tu eléctrico",
          descripcion: "Accesorios para coche eléctrico con más descuento esta semana.",
          elementos: [...MAS_DESCUENTO, ...BARATOS].map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <section className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Chollos de esta semana para tu eléctrico</h1>
        <p className="text-texto-suave">
          Aquí tienes los accesorios para coche eléctrico con más descuento esta semana. El descuento que ves es real: sale del precio anterior o del PVPR que indica Amazon.es.{MAX_DTO > 0 && ` Hoy el mayor llega al ${MAX_DTO} %.`}
        </p>
        <p className="text-texto-suave">
          Solo aparecen productos con el precio revisado en los últimos {DIAS} días ({recientes.length.toLocaleString("es-ES")} de{" "}
          {CHOLLOS.length.toLocaleString("es-ES")}). Última revisión: {formatoFecha(ULTIMA_REVISION)}. Si buscas algo concreto, prueba por modelo:{" "}
          {MODELOS_WEB.map((m, i) => (
            <span key={m.id}>
              {i > 0 && ", "}
              <Link href={`/modelo/${m.id}`} className="font-medium text-verde-boton hover:underline">
                {m.nombre}
              </Link>
            </span>
          ))}
          .
        </p>
      </section>
      {MAS_DESCUENTO.length > 0 && (
        <>
          <h2 className="text-2xl font-semibold">Los {MAS_DESCUENTO.length} con más descuento</h2>
          <Rejilla chollos={MAS_DESCUENTO} prioridad={3} />
        </>
      )}
      <h2 className="text-2xl font-semibold">Por 20 € o menos</h2>
      <Rejilla chollos={BARATOS} />
      <Faq preguntas={PREGUNTAS} />
    </main>
  );
}

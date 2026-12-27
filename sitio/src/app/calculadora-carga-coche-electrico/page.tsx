import Link from "@/components/Enlace";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { CalculadoraCarga } from "@/components/CalculadoraCarga";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { TiraChollos } from "@/components/TiraChollos";
import { chollosDeCategoria, ordenar, primeros } from "@/datos/chollos";
import { COCHES_CARGA, energiaDeRed, FECHA_COCHES, FUENTE_COCHES, potenciaReal, PUNTOS } from "@/lib/carga";
import { HUBS } from "@/lib/contenido";
import { GUIA_POR_SLUG } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

const RUTA = "/calculadora-carga-coche-electrico";

export const metadata = metaPagina({
  titulo: "Calculadora de carga: cuánto tarda y cuesta tu eléctrico",
  descripcion: "Elige tu coche eléctrico y dónde cargas: te dice cuánto tarda, cuánto cuesta con tu precio del kWh y qué cable o cargador necesitas.",
  ruta: RUTA,
});

const PREGUNTAS = [
  {
    pregunta: "¿Por qué mi coche carga más lento de lo que dice el poste?",
    respuesta: "Porque manda el límite más bajo de los tres: el punto de carga, el cable y el cargador de a bordo del coche. Un coche de 11 kW no pasa de 11 kW en un poste de 22 kW.",
  },
  {
    pregunta: "¿Qué cable Tipo 2 compro, de 16 o de 32 amperios?",
    respuesta: "El de 32 A sirve en más sitios. En un punto monofásico, uno de 16 A te deja en 3,7 kW aunque tu coche y el poste admitan 7,4 kW.",
  },
  {
    pregunta: "¿El cálculo incluye las pérdidas?",
    respuesta: "Sí, un 10 %, que es una aproximación. Con pocos amperios o mucho frío pueden ser mayores. Tampoco cuenta los impuestos ni el término fijo de tu factura.",
  },
  {
    pregunta: "¿Sirve para la carga rápida?",
    respuesta: "No. En corriente continua la potencia cambia mucho durante la carga y el cálculo sería engañoso. Esta calculadora es para enchufes, wallbox y postes de corriente alterna.",
  },
];

/** Solo las que ya están publicadas. */
const GUIAS_DE_CARGA = ["cargador-portatil-coche-electrico-cual-comprar", "wallbox-cargador-de-pared-cual-comprar", "cable-tipo-2-cual-comprar"].flatMap((s) => GUIA_POR_SLUG.get(s) ?? []);

const horas = (h: number) => `${h.toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} h`;
const punto = (id: string) => PUNTOS.find((p) => p.id === id)!;

export default function PaginaCalculadora() {
  const carga = primeros(ordenar(chollosDeCategoria("carga"), "descuento"), 6);
  const columnas = [punto("schuko"), punto("mono32"), punto("tri16")];
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-6 px-4 py-6">
      <Migas migas={[{ nombre: "Guías", ruta: "/guias" }, { nombre: "Calculadora de carga", ruta: RUTA }]} />
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Calculadora de carga de coche eléctrico",
          url: `${SITIO}${RUTA}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Web",
          inLanguage: "es-ES",
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        }}
      />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">¿Cuánto tarda y cuánto cuesta cargar tu coche eléctrico?</h1>
        <p className="text-texto-suave">Elige tu coche y dónde lo enchufas. Verás el tiempo, el coste con tu precio de la luz y qué cable o cargador te hace falta.</p>
      </section>
      <CalculadoraCarga modelos={Object.keys(HUBS)} guiaPortatil={GUIA_POR_SLUG.has("cargador-portatil-coche-electrico-cual-comprar")} />
      <TiraChollos titulo="Cables y cargadores con el precio de hoy" etiqueta="Cables y cargadores" lista={carga} />
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Tiempo de carga del 20 al 80 % por modelo</h2>
        <div className="overflow-x-auto rounded-xl border border-borde">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-superficie">
              <tr>
                <th scope="col" className="p-3">Coche (batería útil)</th>
                <th scope="col" className="p-3">Máximo en alterna</th>
                {columnas.map((p) => (
                  <th scope="col" key={p.id} className="p-3">{p.nombre}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COCHES_CARGA.map((c) => (
                <tr key={c.id} className="border-t border-borde">
                  <th scope="row" className="p-3 font-medium">{c.nombre}</th>
                  <td className="p-3">{c.kwAC.toLocaleString("es-ES")} kW</td>
                  {columnas.map((p) => (
                    <td key={p.id} className="p-3">{horas(energiaDeRed(c.kwh, 20, 80) / potenciaReal(c, p))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ancho-texto text-sm text-texto-suave">
          Batería útil y potencia de serie consultadas en{" "}
          <a href={FUENTE_COCHES} target="_blank" rel="noopener" className="text-verde-boton hover:underline">EV Database</a> el {FECHA_COCHES}. Los tiempos son un cálculo nuestro con un 10 % de pérdidas, no una prueba. Tu versión puede
          llevar otra batería u otro cargador de a bordo, y algunos coches limitan más la carga en una sola fase: compruébalo en su ficha técnica.
        </p>
      </section>
      <p className="ancho-texto text-sm text-texto-suave">
        Para elegir:{" "}
        {GUIAS_DE_CARGA.map((g, i) => (
          <span key={g.slug}>
            {i > 0 && " · "}
            <Link href={`/guias/${g.slug}`} className="text-verde-boton hover:underline">{g.h1}</Link>
          </span>
        ))}
      </p>
      <Faq preguntas={PREGUNTAS} />
      <AvisoTelegram pos="calculadora-carga-coche-electrico" />
    </main>
  );
}

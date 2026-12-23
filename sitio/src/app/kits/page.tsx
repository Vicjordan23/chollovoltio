import { AvisoTelegram } from "@/components/AvisoTelegram";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { KitsWeb } from "@/components/KitsWeb";
import { Migas } from "@/components/Migas";
import { KITS_LISTOS } from "@/lib/kits";
import { META_KITS } from "@/lib/kits-datos";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

const RUTA = "/kits";

export const metadata = metaPagina({ titulo: META_KITS.titulo, descripcion: META_KITS.descripcion, ruta: RUTA });

const PREGUNTAS = [
  {
    pregunta: "¿Tengo que comprar el kit entero?",
    respuesta: "No. Quita lo que ya tengas y al botón solo van las piezas marcadas. En Amazon puedes borrar cualquier cosa de la cesta antes de pagar.",
  },
  {
    pregunta: "¿Es más barato que comprarlo por separado?",
    respuesta: "No hay descuento por llevarlo junto: cada producto cuesta lo mismo que en su ficha. Lo que te ahorras es buscar cada cosa y comprobar que encaja con las demás.",
  },
  {
    pregunta: "¿Cómo se eligen los productos?",
    respuesta: "Primero salen los que hoy están rebajados en Amazon.es y después los más baratos que cumplen lo que pide cada pieza. Se revisa cada día con los datos de la tienda. No los hemos probado uno a uno.",
  },
];

export default function PaginaKits() {
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: "Kits", ruta: RUTA }]} />
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: META_KITS.h1,
          url: `${SITIO}${RUTA}`,
          itemListElement: KITS_LISTOS.map((k, i) => ({ "@type": "ListItem", position: i + 1, name: k.titulo, url: `${SITIO}${RUTA}#${k.id}` })),
        }}
      />
      <section className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-semibold">
          <span aria-hidden>🧺</span> {META_KITS.h1}
        </h1>
        <p className="text-texto-suave">{META_KITS.intro}</p>
        <nav aria-label="Kits de esta página">
          <ul className="flex flex-wrap gap-2">
            {KITS_LISTOS.map((k) => (
              <li key={k.id}>
                <a href={`#${k.id}`} className="block rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-semibold hover:border-verde-boton">
                  <span aria-hidden>{k.icono}</span> {k.titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <KitsWeb kits={KITS_LISTOS} />
      <Faq preguntas={PREGUNTAS} />
      <AvisoTelegram pos="kits" />
    </main>
  );
}

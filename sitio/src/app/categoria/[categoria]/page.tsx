import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIAS, jsonLdColeccion, nombreCategoria, type IdCategoria } from "@/core";
import { Faq } from "@/components/Faq";
import { ListaGuias } from "@/components/ListaGuias";
import { Filtros } from "@/components/Filtros";
import { Paginacion } from "@/components/Paginacion";
import { Rejilla } from "@/components/Rejilla";
import { chollosDeCategoria, pagina, primeros, totalPaginas } from "@/datos/chollos";
import Link from "@/components/Enlace";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { CONSEJOS_CATEGORIA, HUBS } from "@/lib/contenido";
import { comparativasDeCategoria, hayPaginaDeModelo, mejoresDeCategoria } from "@/lib/enlaces";
import { guiasDeCategoria } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

/** Preguntas propias de cada categoría: respuestas generales ciertas, sin cifras de un producto concreto. */
const PREGUNTAS_CATEGORIA: Partial<Record<IdCategoria, { pregunta: string; respuesta: string }[]>> = {
  alfombrillas: [
    { pregunta: "¿Valen las alfombrillas de otro modelo?", respuesta: "No conviene: cada modelo tiene un suelo, unos anclajes y una posición de pedales distintos. Elige siempre las de tu modelo y años." },
    { pregunta: "¿Es mejor TPE, goma o moqueta?", respuesta: "El TPE y la goma se lavan en segundos y retienen agua y barro; la moqueta queda más bonita pero se ensucia antes." },
  ],
  carga: [
    { pregunta: "¿Qué cable necesito para un poste público?", respuesta: "Un cable Tipo 2 a Tipo 2 para los postes de alterna que no llevan manguera. Los cargadores rápidos ya llevan su propio cable." },
    { pregunta: "¿Un cable de más kW carga más rápido?", respuesta: "No por sí solo: manda lo que admite tu coche en alterna y lo que da el poste o tu instalación." },
    { pregunta: "¿Para qué sirve un adaptador V2L?", respuesta: "Para sacar corriente del coche y enchufar un aparato de 230 V. Solo funciona si tu coche tiene la función V2L y el adaptador es compatible con él." },
  ],
  emergencia: [
    { pregunta: "¿Es obligatoria la baliza V16?", respuesta: "Desde el 1 de enero de 2026, en España la V16 conectada sustituye a los triángulos de emergencia." },
    { pregunta: "¿Vale una luz V16 barata?", respuesta: "Sí, si es conectada y está en la lista de modelos certificados de la DGT. El precio no cambia lo que exige la norma; desconfía de las que solo dan luz." },
    { pregunta: "¿Qué hago si el techo es de cristal?", respuesta: "El imán no agarra. Colócala en la zona de acero más alta que alcances, como el marco del techo, y pruébalo antes en casa." },
  ],
  aspiradores: [
    { pregunta: "¿Qué potencia necesita una aspiradora de coche sin cable?", respuesta: "Los vendedores dan la succión en pascales y no siempre la miden igual. Para migas y polvo basta casi cualquiera; para arena y pelo busca una con cepillo y filtro lavable." },
    { pregunta: "¿Puedo cargarla en el coche?", respuesta: "Si se carga por USB-C, sí, con el puerto del coche o un cargador de mechero." },
  ],
  infladores: [
    { pregunta: "¿Es mejor un hinchador de batería o de mechero?", respuesta: "El de batería es más cómodo y sirve para bicis y balones, pero hay que acordarse de cargarlo. El de mechero no necesita recarga, aunque depende del largo del cable." },
    { pregunta: "¿Puede inflar una rueda de coche desde cero?", respuesta: "Muchos pueden, aunque tardan y se calientan. Están pensados sobre todo para ajustar la presión y salir de un pinchazo lento." },
  ],
  invierno: [
    { pregunta: "¿Qué medida de cubre parabrisas necesito?", respuesta: "Mide el ancho y el alto del cristal por fuera y elige una que cubra unos centímetros más por cada lado." },
    { pregunta: "¿Los imanes agarran en cualquier coche?", respuesta: "Solo en chapa de acero. Si tu coche es de aluminio, busca una funda que se sujete cerrando las puertas." },
  ],
  parasoles: [
    { pregunta: "¿Sirve de algo un parasol en un coche eléctrico?", respuesta: "Sí. El habitáculo se calienta menos, así que el aire acondicionado trabaja menos al arrancar, y se protegen la pantalla y el salpicadero." },
    { pregunta: "¿Hace falta uno para el techo de cristal?", respuesta: "Depende del coche: muchos techos ya filtran el sol. Si notas calor en verano, uno a medida se quita y se pone rápido." },
  ],
  "cargadores-usb": [
    { pregunta: "¿Cuántos vatios necesito?", respuesta: "Para un móvil, 20 W o más por USB-C. Para un portátil busca un puerto de 45 W o 60 W y un cable que los admita." },
    { pregunta: "¿Se queda encendido al apagar el coche?", respuesta: "Depende de si tu toma de 12 V sigue activa. El consumo es mínimo, pero desenchúfalo si vas a dejar el coche parado semanas." },
  ],
  llaves: [
    { pregunta: "¿Cómo sé qué funda va con mi llave?", respuesta: "Compara la forma y el número de botones con la foto. Una misma marca puede tener varios mandos distintos." },
  ],
  fundas: [
    { pregunta: "¿Son compatibles con el airbag lateral?", respuesta: "Solo las que llevan una abertura o costura preparada para él. Si la ficha no lo dice, no la uses en un asiento con airbag." },
  ],
};

/** Título y arranque de la descripción para buscadores (22/12/2026, según las búsquedas de Search Console). */
const TEXTOS_SEO: Partial<Record<IdCategoria, { titulo: string; descripcion: string }>> = {
  carga: { titulo: "Cable Tipo 2 y cargador portátil para coche eléctrico", descripcion: "Cables Tipo 2, cargadores portátiles para enchufe y adaptadores V2L para coche eléctrico" },
  emergencia: { titulo: "Luces de emergencia V16 baratas y conectadas a la DGT", descripcion: "Balizas V16 conectadas y homologadas, de la más barata a la más completa" },
  alfombrillas: { titulo: "Alfombrillas a medida para coche eléctrico en oferta", descripcion: "Alfombrillas de TPE y goma a medida para Kia, BYD, Leapmotor, Renault, Volvo y más" },
  infladores: { titulo: "Hinchador eléctrico de ruedas portátil: ofertas", descripcion: "Infladores eléctricos de batería y de mechero con parada automática" },
  aspiradores: { titulo: "Aspiradora de coche sin cable: ofertas y precios", descripcion: "Aspiradoras de mano sin cable para el coche, con boquillas para asientos y rincones" },
  parasoles: { titulo: "Parasol para coche eléctrico: parabrisas y techo", descripcion: "Parasoles a medida y universales para el parabrisas, las ventanillas y el techo de cristal" },
  "cargadores-usb": { titulo: "Cargador USB-C para coche: mechero y carga rápida", descripcion: "Cargadores de mechero USB-C de carga rápida para móvil, tablet y portátil" },
  invierno: { titulo: "Cubre parabrisas para heladas: ofertas y precios", descripcion: "Cubre parabrisas antihielo con imanes o solapas para no rascar por la mañana" },
  pantalla: { titulo: "Protector de pantalla para coche eléctrico a medida", descripcion: "Protectores de cristal templado, brillo o mate, cortados para la pantalla de cada modelo" },
  consola: { titulo: "Organizador de consola para coche eléctrico a medida", descripcion: "Bandejas y cajas para la consola central, hechas para cada modelo" },
  maletero: { titulo: "Maletero de coche eléctrico: alfombras y organizadores", descripcion: "Bandejas a medida, alfombras y organizadores plegables para el maletero" },
  soportes: { titulo: "Soporte de móvil para coche: MagSafe, rejilla y ventosa", descripcion: "Soportes de móvil magnéticos, de rejilla y de salpicadero" },
  camaras: { titulo: "Dashcam para coche: cámaras delanteras y traseras", descripcion: "Cámaras para coche que graban en bucle, delanteras y con cámara trasera" },
  fundas: { titulo: "Fundas de asiento para coche eléctrico en oferta", descripcion: "Fundas de asiento universales y a medida para delante y detrás" },
  llaves: { titulo: "Funda para llave de coche: BYD, Kia, Renault y más", descripcion: "Fundas de silicona, TPU y piel para el mando de cada eléctrico" },
  luces: { titulo: "Luces LED para el interior del coche en oferta", descripcion: "Tiras y puntos de luz LED para el habitáculo y el maletero" },
  mascotas: { titulo: "Funda de coche para perro y accesorios para viajar", descripcion: "Fundas tipo hamaca y protectores para llevar al perro en el coche" },
  neveras: { titulo: "Nevera para coche de 12 V: ofertas y precios", descripcion: "Neveras portátiles para coche, de compresor y termoeléctricas" },
  arrancadores: { titulo: "Arrancador de batería portátil para coche en oferta", descripcion: "Arrancadores de 12 V para despertar un eléctrico o arrancar otro coche" },
  asiento: { titulo: "Organizador de asiento trasero para coche en oferta", descripcion: "Organizadores para el respaldo con bolsillos, hueco para tablet y protección contra patadas" },
  limpieza: { titulo: "Limpieza de coche: kits, microfibras y cepillos", descripcion: "Kits, microfibras y cepillos para limpiar el coche por dentro y por fuera" },
  seguridad: { titulo: "Martillo de emergencia para coche: ofertas y precios", descripcion: "Martillos rompecristales con cortacinturones para llevar a mano en el coche" },
  otros: { titulo: "Más accesorios para coche eléctrico en oferta", descripcion: "Protectores, molduras, fundas y otros accesorios para cada modelo de eléctrico" },
  "accesorios-carga": { titulo: "Bolsa para cable de carga de coche eléctrico", descripcion: "Bolsas y organizadores para guardar el cable Tipo 2" },
};

// Solo existen las rutas generadas en el build; el resto da 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIAS.filter((c) => chollosDeCategoria(c.id).length > 0).map((c) => ({ categoria: c.id }));
}

function valida(id: string): IdCategoria | null {
  return CATEGORIAS.some((c) => c.id === id) ? (id as IdCategoria) : null;
}

export async function generateMetadata({ params }: PageProps<"/categoria/[categoria]">): Promise<Metadata> {
  const id = valida((await params).categoria);
  if (!id) return {};
  const n = chollosDeCategoria(id).length;
  const titulo = TEXTOS_SEO[id]?.titulo ?? `${nombreCategoria(id)} para coche eléctrico en oferta`;
  const texto = TEXTOS_SEO[id]?.descripcion;
  const descripcion = texto
    ? `${texto}. ${n.toLocaleString("es-ES")} productos con el precio de Amazon.es revisado cada día y consejos para elegir.`
    : `${n.toLocaleString("es-ES")} productos de ${nombreCategoria(id).toLowerCase()} para coche eléctrico en Amazon.es, con el precio revisado cada día.`;
  return metaPagina({ titulo, descripcion, ruta: `/categoria/${id}` });
}

export default async function PaginaCategoria({ params }: PageProps<"/categoria/[categoria]">) {
  const id = valida((await params).categoria);
  if (!id) notFound();
  const lista = chollosDeCategoria(id);
  const guias = guiasDeCategoria(id);
  const comparativas = comparativasDeCategoria(id);
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: nombreCategoria(id), ruta: `/categoria/${id}` }]} />
      <JsonLd
        datos={jsonLdColeccion({
          url: `${SITIO}/categoria/${id}`,
          nombre: `${nombreCategoria(id)} para coche eléctrico`,
          descripcion: `Chollos de ${nombreCategoria(id).toLowerCase()} para coche eléctrico.`,
          elementos: primeros(lista, 24).map((c) => ({ nombre: c.titulo, url: `${SITIO}/chollo/${c.slug}` })),
        })}
      />
      <h1 className="text-2xl font-semibold sm:text-3xl">{nombreCategoria(id)} para tu eléctrico</h1>
      {/* En el móvil el texto va debajo de los productos (max-sm:order), sin cambiar el orden del HTML. */}
      <section className="flex flex-col gap-3 max-sm:order-1">
        <p className="text-texto-suave">
          {lista.length.toLocaleString("es-ES")} productos de {nombreCategoria(id).toLowerCase()} con el precio de Amazon.es revisado cada día.
        </p>
        <p className="ancho-texto text-texto-suave">{CONSEJOS_CATEGORIA[id]}</p>
        <p className="ancho-texto text-texto-suave">
          Por modelo:{" "}
          {Object.values(HUBS)
            .filter((h) => hayPaginaDeModelo(h.modelo, id))
            .map((h, i) => (
              <span key={h.modelo}>
                {i > 0 && " · "}
                <Link href={`/modelo/${h.modelo}/${id}`} className="font-medium text-verde-boton hover:underline">
                  {nombreCategoria(id)} para {h.nombre}
                </Link>
              </span>
            ))}
        </p>
        {comparativas.length > 0 && (
          <p className="ancho-texto text-texto-suave">
            Cómo elegir:{" "}
            {comparativas.map((c, i) => (
              <span key={c.id}>
                {i > 0 && " · "}
                <Link href={`/comparativas/${c.id}`} className="font-medium text-verde-boton hover:underline">
                  {c.nombre}: guía y comparativa
                </Link>
              </span>
            ))}
            {mejoresDeCategoria(id).map((r) => (
              <span key={r.ruta}>
                {" · "}
                <Link href={r.ruta} className="font-medium text-verde-boton hover:underline">
                  {r.titulo}
                </Link>
              </span>
            ))}
          </p>
        )}
      </section>
      <Filtros filtro={{ categoria: id }} />
      <Rejilla chollos={pagina(lista, 1)} prioridad={3} />
      <Paginacion actual={1} total={totalPaginas(lista)} base={`/categoria/${id}`} prefijo={`/categoria/${id}`} />
      <AvisoTelegram pos="categoria" />
      <div className="flex flex-col gap-5 max-sm:order-2">
        <ListaGuias titulo="Guías para elegir bien" guias={guias} />
        {PREGUNTAS_CATEGORIA[id] && <Faq preguntas={PREGUNTAS_CATEGORIA[id]!} />}
      </div>
    </main>
  );
}

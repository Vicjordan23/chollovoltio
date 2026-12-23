import type { Metadata } from "next";
import Link from "next/link";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { ChollosDelDia } from "@/components/ChollosDelDia";
import { Escaparate } from "@/components/Escaparate";
import { CHOLLOS } from "@/datos/chollos";
import { MODELOS_WEB } from "@/core";
import { FiltroModelo } from "@/components/FiltroModelo";
import { MasClicados } from "@/components/MasClicados";
import { Comparativas } from "@/components/RejillaComparativas";
import { COMPARATIVAS, comparados } from "@/lib/comparativas";
import { popular } from "@/lib/populares";
import { SelloPrecio } from "@/components/SelloPrecio";
import { Faq } from "@/components/Faq";
import { LoMasBuscado } from "@/components/LoMasBuscado";
import { ListaGuias } from "@/components/ListaGuias";
import { masRecientes } from "@/lib/calendario";
import { GUIAS } from "@/lib/guias";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Chollo Voltio: chollos en accesorios para coche eléctrico",
  absoluto: true,
  descripcion: `${CHOLLOS.length} accesorios para coche eléctrico (Kia EV3, Renault 5, BYD, Leapmotor y universales) con su precio en Amazon.es revisado cada día.`,
  ruta: "/",
});

const PREGUNTAS = [
  {
    pregunta: "¿Qué es Chollo Voltio?",
    respuesta:
      "Una web gratuita que reúne accesorios para coche eléctrico de Amazon.es, con el precio revisado cada día, comparativas por tipo de producto y guías de compra.",
  },
  {
    pregunta: "¿Qué cuenta como chollo?",
    respuesta:
      "Solo marcamos como chollo una rebaja real en Amazon de al menos un 10 % y 2 € sobre el precio anterior que muestra la propia tienda.",
  },
  {
    pregunta: "¿Cómo ganáis dinero?",
    respuesta:
      "Los enlaces son de afiliado: si compras, podemos recibir una comisión sin coste extra para ti. En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos.",
  },
  {
    pregunta: "¿Cómo sé si un accesorio vale para mi coche?",
    respuesta:
      "Cada producto indica para qué modelo es o si es universal. Lo que va a medida (alfombrillas, bandejas, protectores de pantalla) tiene que nombrar tu modelo y tus años: confírmalo en Amazon antes de comprar.",
  },
];

/** Mientras no haya clics suficientes: el primer producto de las primeras comparativas. */
const destacados = () => COMPARATIVAS.slice(0, 8).flatMap((c) => comparados(c).slice(0, 1).map((x) => popular(x.chollo)));

export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-5 px-4 py-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <section className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold">Accesorios para tu eléctrico, comparados</h1>
          <p className="text-texto-suave">Elige el tipo de accesorio o tu modelo: opciones de Amazon.es con su precio revisado cada día.</p>
        </section>
        <FiltroModelo />
      </div>
      <Escaparate />
      <ChollosDelDia />
      <LoMasBuscado grande />
      <Link href="/calculadora-carga-coche-electrico" className="tarjeta-viva flex items-center gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
        <span aria-hidden className="text-3xl">🔌</span>
        <span className="flex flex-col">
          <span className="text-lg font-semibold">¿Cuánto tarda y cuánto cuesta cargar tu coche?</span>
          <span className="text-sm text-texto-suave">Elige tu modelo y tu enchufe. También te dice qué cable necesitas.</span>
        </span>
      </Link>
      <MasClicados inicial={destacados()} sello={<SelloPrecio />} />
      <Comparativas />
      <p>
        <Link href="/buscar" className="font-medium text-verde-boton hover:underline">
          Buscar en todo el catálogo ({CHOLLOS.length.toLocaleString("es-ES")} accesorios) →
        </Link>
      </p>
      <AvisoTelegram />
      <ListaGuias titulo="Guías de compra" guias={masRecientes(GUIAS).slice(0, 6)} />
      <section className="flex max-w-3xl flex-col gap-3 text-texto-suave">
        <h2 className="text-2xl font-semibold text-texto">Accesorios para coche eléctrico, con su precio real</h2>
        <p>
          Chollo Voltio reúne accesorios para coches eléctricos que se venden en Amazon.es: lo que va a medida de cada modelo y lo
          universal que sirve en cualquier eléctrico. En cada producto ves el <strong>precio de Amazon</strong>, que revisamos cada día.
        </p>
        <p>
          Empieza por tu coche:{" "}
          {MODELOS_WEB.map((m, i) => (
            <span key={m.id}>
              {i > 0 && (i === MODELOS_WEB.length - 1 ? " o " : ", ")}
              <Link href={`/modelo/${m.id}`} className="font-medium text-verde-boton hover:underline">{m.nombre}</Link>
            </span>
          ))}
          . Mira los <Link href="/chollos-esta-semana" className="font-medium text-verde-boton hover:underline">chollos de esta semana</Link>, las{" "}
          <Link href="/comparativas" className="font-medium text-verde-boton hover:underline">comparativas</Link> por tipo de accesorio o ve directo a{" "}
          <Link href="/comparativas/cables-tipo-2" className="font-medium text-verde-boton hover:underline">cables Tipo 2</Link> y{" "}
          <Link href="/comparativas/balizas-v16" className="font-medium text-verde-boton hover:underline">balizas V16</Link>.
        </p>
      </section>
      <Faq preguntas={PREGUNTAS} />
    </main>
  );
}

import Link from "@/components/Enlace";
import { jsonLdFaq } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { CargaDelModelo } from "@/components/CargaDelModelo";
import { FuenteFicha } from "@/components/FuenteFicha";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { TiraChollos } from "@/components/TiraChollos";
import { chollosSoloDeModelo, primeros } from "@/datos/chollos";
import { HUBS } from "@/lib/contenido";
import { rutaCargador } from "@/lib/cargador";
import { duelosDe, nombreDuelo, slugDuelo } from "@/lib/duelos";
import { consejosDe, esTop, FICHAS, mayor, maleteroMayor, num, porVersion, preguntasDe, puestoMaletero, segunVersion, textoBomba, type FichaCoche } from "@/lib/fichas";
import { GUIA_POR_SLUG } from "@/lib/guias";
import { PROBLEMAS_POR_ID, rutaProblemas } from "@/lib/problemas";
import { RECAMBIOS_POR_ID, rutaRecambios } from "@/lib/recambios";

const existe = (ruta?: string) => !!ruta && (!ruta.startsWith("/guias/") || GUIA_POR_SLUG.has(ruta.slice(7)));

export function FichaDelCoche({ f }: { f: FichaCoche }) {
  const v = mayor(f);
  const propios = primeros(chollosSoloDeModelo(f.id), 6);
  const duelos = duelosDe(f.id);
  const preguntas = preguntasDe(f);
  const bomba = textoBomba(f);
  const puesto = puestoMaletero(f);
  const cifras = [
    { n: segunVersion(f, (x) => x.maletero), u: "litros de maletero" },
    { n: num(f.largo), u: "cm de largo" },
    { n: segunVersion(f, (x) => x.real), u: "km reales estimados" },
    { n: num(v.ac), u: "kW en un poste o wallbox" },
  ];
  const filas: [string, string | null][] = [
    ["Medidas (largo × ancho × alto)", `${num(f.largo)} × ${num(f.ancho)} × ${num(f.alto)} cm`],
    ["Ancho con espejos", f.anchoEspejos ? `${num(f.anchoEspejos)} cm` : null],
    ["Maletero", porVersion(f, (x) => x.maletero, "litros")],
    ["Maletero con asientos abatidos", porVersion(f, (x) => x.maleteroMax, "litros")],
    ["Batería útil", `${segunVersion(f, (x) => x.kwh)} kWh`],
    ["Autonomía homologada (WLTP)", porVersion(f, (x) => x.wltp, "km")],
    ["Autonomía real estimada", porVersion(f, (x) => x.real, "km")],
    ["Carga rápida, pico", porVersion(f, (x) => x.dc, "kW")],
    ["Bomba de calor", bomba],
    ["Peso", porVersion(f, (x) => x.peso, "kg")],
    ["0 a 100 km/h", porVersion(f, (x) => x.acel, "s")],
  ];
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }, { nombre: f.nombre, ruta: `/coches/${f.id}` }]} />
      <JsonLd datos={jsonLdFaq(preguntas)} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">{f.nombre}: maletero, medidas, autonomía y carga</h1>
        <p className="text-texto-suave">
          El {f.nombre} tiene {segunVersion(f, (x) => x.maletero)} litros de maletero y mide {num(f.largo)} cm de largo. De los {FICHAS.length} eléctricos que comparamos, {puesto === 1 ? "es el que más maletero tiene" : `es el n.º ${puesto} por maletero`}
          . Aquí tienes sus datos y lo que significan para elegir cable, barras o alfombrillas.
        </p>
      </section>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cifras.map((c) => (
          <li key={c.u} className="flex flex-col rounded-2xl border border-tarjeta-borde bg-tarjeta p-4">
            <span className="text-2xl font-extrabold text-verde-boton sm:text-3xl">{c.n}</span>
            <span className="text-sm text-texto-suave">{c.u}</span>
          </li>
        ))}
      </ul>
      <Seccion icono="🛒" titulo={`Qué comprar para tu ${f.nombre} (y qué no)`} color="#0b6b4f">
        <ul className="grid gap-3 md:grid-cols-2">
          {consejosDe(f).map((c) => (
            <li key={c.titulo} className="flex gap-3 rounded-xl border border-tarjeta-borde bg-tarjeta p-4">
              <span aria-hidden className="text-2xl">{c.icono}</span>
              <span className="flex flex-col gap-1">
                <strong>{c.titulo}</strong>
                <span className="text-sm text-texto-suave">{c.texto}</span>
                {existe(c.ruta) && <Link href={c.ruta!} className="w-fit text-sm font-medium text-verde-boton hover:underline">{c.enlace} →</Link>}
              </span>
            </li>
          ))}
        </ul>
      </Seccion>
      {propios.length > 0 && (
        <div className="flex flex-col gap-2">
          <TiraChollos titulo={`Accesorios a medida del ${f.nombre}`} etiqueta={`Accesorios para ${f.nombre}`} lista={propios} />
          {HUBS[f.id] && <Link href={`/modelo/${f.id}`} className="w-fit font-medium text-verde-boton hover:underline">Ver todos los accesorios para {f.nombre} →</Link>}
        </div>
      )}
      <Seccion icono="📐" titulo="Ficha completa" color="#1d4e89">
        <div className="overflow-x-auto rounded-xl border border-borde bg-superficie">
          <table className="w-full text-left text-sm">
            <tbody>
              {filas.flatMap(([dato, valor]) =>
                valor ? [
                  <tr key={dato} className="border-t border-borde first:border-t-0">
                    <th scope="row" className="w-2/5 p-3 font-medium">{dato}</th>
                    <td className="p-3">{valor}</td>
                  </tr>,
                ] : [],
              )}
            </tbody>
          </table>
        </div>
        {!!f.otras && <p className="text-sm">Datos de {f.versiones.map((x) => x.nombre).join(" y ")}. Hay más versiones a la venta, con otra batería, potencia o equipamiento.</p>}
      </Seccion>
      <CargaDelModelo modelo={f.id} nombre={f.nombre} />
      {esTop(f) && <Link href={rutaCargador(f.id)} className="w-fit font-medium text-verde-boton hover:underline">Qué cargador y qué cable necesita el {f.nombre} →</Link>}
      {PROBLEMAS_POR_ID.has(f.id) && <Link href={rutaProblemas(f.id)} className="w-fit font-medium text-verde-boton hover:underline">Problemas conocidos y llamadas a revisión del {f.nombre} →</Link>}
      {RECAMBIOS_POR_ID.has(f.id) && <Link href={rutaRecambios(f.id)} className="w-fit font-medium text-verde-boton hover:underline">Recambios y medidas del {f.nombre}: neumáticos, batería de 12 V y más →</Link>}
      <Seccion icono="❓" titulo={`Lo que más se pregunta del ${f.nombre}`} color="#7a3b8f">
        <dl className="grid gap-3 md:grid-cols-2">
          {preguntas.map((p) => (
            <div key={p.pregunta} className="rounded-xl border border-tarjeta-borde bg-tarjeta p-4">
              <dt className="font-semibold">{p.pregunta}</dt>
              <dd className="mt-1 text-texto-suave">{p.respuesta}</dd>
            </div>
          ))}
        </dl>
      </Seccion>
      <nav aria-label="Comparar con otros coches" className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Compáralo</h2>
        <ul className="flex flex-wrap gap-2">
          {[...duelos.map((d) => ({ ruta: `/coches/${slugDuelo(d)}`, texto: nombreDuelo(d) })), { ruta: "/coches", texto: `Los ${FICHAS.length} coches en una tabla` }].map((x) => (
            <li key={x.ruta}>
              <Link href={x.ruta} className="block rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-semibold hover:border-verde-boton">{x.texto}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <FuenteFicha />
      <AvisoTelegram pos="coches" />
    </main>
  );
}

export const descripcionFicha = (f: FichaCoche) =>
  `${f.nombre}: ${maleteroMayor(f)} litros de maletero, ${num(f.largo)} cm de largo y ${mayor(f).real} km reales. Bomba de calor, barras de techo, V2L y qué cable necesita.`;

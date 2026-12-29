import Link from "@/components/Enlace";
import { jsonLdColeccion } from "@/core";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { FuenteFicha } from "@/components/FuenteFicha";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { TablaCoches } from "@/components/TablaCoches";
import { rutaCargador } from "@/lib/cargador";
import { DUELOS, nombreDuelo, slugDuelo } from "@/lib/duelos";
import { FICHAS, FICHAS_TOP, maleteroMayor, mayor } from "@/lib/fichas";
import { metaPagina } from "@/lib/seo";
import { SITIO } from "@/lib/sitio";

const TITULO = `Maletero, medidas y autonomía de ${FICHAS.length} coches eléctricos`;
const DESCRIPCION = `Compara el maletero, las medidas y la autonomía real de ${FICHAS.length} coches eléctricos que se venden en España, sin contar los Tesla. Ordena por lo que te importe.`;

export const metadata = metaPagina({ titulo: TITULO, descripcion: DESCRIPCION, ruta: "/coches" });

export default function PaginaCoches() {
  const filas = FICHAS.map((f) => {
    const v = mayor(f);
    return { id: f.id, nombre: f.nombre, version: v.nombre === f.nombre.split(" ").at(-1) ? "Versión única" : v.nombre, maletero: v.maletero, largo: f.largo, ancho: f.ancho, real: v.real, frio: v.frioAutopista, dc: v.dc };
  });
  const grande = [...FICHAS].sort((a, b) => maleteroMayor(b) - maleteroMayor(a))[0]!;
  const corto = [...FICHAS].sort((a, b) => a.largo - b.largo)[0]!;
  const lejos = [...FICHAS].sort((a, b) => mayor(b).real - mayor(a).real)[0]!;
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }]} />
      <JsonLd datos={jsonLdColeccion({ url: `${SITIO}/coches`, nombre: TITULO, descripcion: DESCRIPCION, elementos: FICHAS.map((f) => ({ nombre: f.nombre, url: `${SITIO}/coches/${f.id}` })) })} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">Maletero, medidas y autonomía de {FICHAS.length} coches eléctricos</h1>
        <p className="text-texto-suave">
          De los {FICHAS.length} eléctricos que comparamos, sin contar los Tesla, el {grande.nombre} es el que tiene más maletero ({maleteroMayor(grande)} litros), el {corto.nombre} es el más corto ({Math.round(corto.largo)} cm) y el {lejos.nombre} el que más lejos llega (
          {mayor(lejos).real} km de uso mixto). Pulsa un coche para ver su ficha y qué accesorios le valen.
        </p>
      </section>
      <Seccion icono="📊" titulo={`Compara los ${FICHAS.length} coches`} color="#0b6b4f">
        <TablaCoches filas={filas} />
        <p className="text-sm">Datos de la versión con más batería de cada coche. «Autopista con frío» es a 10 grados bajo cero y con calefacción.</p>
      </Seccion>
      <Seccion icono="⚔️" titulo="¿Dudas entre dos?" color="#1d4e89">
        <ul className="grid gap-2 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
          {DUELOS.map((d) => (
            <li key={slugDuelo(d)}>
              <Link href={`/coches/${slugDuelo(d)}`} className="tarjeta-viva block h-full rounded-xl border border-tarjeta-borde bg-tarjeta p-3 font-medium hover:border-verde-boton">{nombreDuelo(d)}</Link>
            </li>
          ))}
        </ul>
      </Seccion>
      <Seccion icono="🔌" titulo="Qué cargador y qué cable necesita cada uno" color="#7a3b8f">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FICHAS_TOP.map((f) => (
            <li key={f.id}>
              <Link href={rutaCargador(f.id)} className="tarjeta-viva block h-full rounded-xl border border-tarjeta-borde bg-tarjeta p-3 font-medium hover:border-verde-boton">Cargador para {f.nombre}</Link>
            </li>
          ))}
        </ul>
      </Seccion>
      <FuenteFicha />
      <AvisoTelegram pos="coches" />
    </main>
  );
}

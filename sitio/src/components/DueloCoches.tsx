import Link from "@/components/Enlace";
import { AvisoTelegram } from "@/components/AvisoTelegram";
import { FuenteFicha } from "@/components/FuenteFicha";
import { Migas } from "@/components/Migas";
import { Seccion } from "@/components/Seccion";
import { TiraChollos } from "@/components/TiraChollos";
import { chollosSoloDeModelo, primeros } from "@/datos/chollos";
import { duelosDe, filasDuelo, nombreDuelo, slugDuelo, type Duelo } from "@/lib/duelos";
import { FICHA_POR_ID, FICHAS, mayor } from "@/lib/fichas";

export function DueloCoches({ d }: { d: Duelo }) {
  const [x, y] = [FICHA_POR_ID.get(d.a)!, FICHA_POR_ID.get(d.b)!];
  const filas = filasDuelo(x, y);
  const otros = [...new Set([...duelosDe(d.a), ...duelosDe(d.b)])].filter((o) => o !== d);
  const celda = (gana: boolean) => `p-3 ${gana ? "bg-verde-boton/10 font-bold" : ""}`;
  return (
    <main className="mx-auto flex w-full ancho-web flex-1 flex-col gap-5 px-4 py-6">
      <Migas migas={[{ nombre: "Coches", ruta: "/coches" }, { nombre: nombreDuelo(d), ruta: `/coches/${slugDuelo(d)}` }]} />
      <section className="flex ancho-texto flex-col gap-3">
        <h1 className="text-3xl font-semibold">{x.nombre} o {y.nombre}: ¿cuál te encaja?</h1>
        <p className="text-lg">{d.veredicto}</p>
      </section>
      <Seccion icono="⚔️" titulo="Cara a cara" color="#1d4e89">
        <div className="overflow-x-auto rounded-xl border border-borde bg-superficie">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th scope="col" className="p-3"><span className="sr-only">Dato</span></th>
                {[x, y].map((f) => (
                  <th key={f.id} scope="col" className="p-3">
                    <Link href={`/coches/${f.id}`} className="text-verde-boton hover:underline">{f.nombre}</Link>
                    <span className="block text-xs font-normal text-texto-suave">{mayor(f).nombre}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((r) => (
                <tr key={r.dato} className="border-t border-borde">
                  <th scope="row" className="p-3 font-medium">{r.dato}</th>
                  <td className={celda(r.gana === "a")}>{r.a}{r.gana === "a" && <span className="sr-only"> (mejor)</span>}</td>
                  <td className={celda(r.gana === "b")}>{r.b}{r.gana === "b" && <span className="sr-only"> (mejor)</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm">Comparamos la versión con más batería de cada uno. En negrita, el que sale mejor en ese dato. No hemos comparado el precio: cambia con las ayudas y las ofertas de cada marca.</p>
      </Seccion>
      {[x, y].map((f) => (
        <TiraChollos key={f.id} titulo={`Accesorios para ${f.nombre}`} etiqueta={`Accesorios para ${f.nombre}`} lista={primeros(chollosSoloDeModelo(f.id), 6)} />
      ))}
      <nav aria-label="Más comparativas" className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Sigue comparando</h2>
        <ul className="flex flex-wrap gap-2">
          {[
            ...[x, y].map((f) => ({ ruta: `/coches/${f.id}`, texto: `Ficha del ${f.nombre}` })),
            ...otros.map((o) => ({ ruta: `/coches/${slugDuelo(o)}`, texto: nombreDuelo(o) })),
            { ruta: "/coches", texto: `Los ${FICHAS.length} coches en una tabla` },
          ].map((o) => (
            <li key={o.ruta}>
              <Link href={o.ruta} className="block rounded-full border border-borde bg-tarjeta px-4 py-2 text-sm font-semibold hover:border-verde-boton">{o.texto}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <FuenteFicha />
      <AvisoTelegram pos="coches" />
    </main>
  );
}

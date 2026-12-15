import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatoEuros } from "@/core";
import { Migas } from "@/components/Migas";
import { finalDe, formatoFecha, ULTIMA_REVISION } from "@/datos/chollos";
import { publicables, ranking } from "@/lib/ranking-motor";
import { RANKINGS } from "@/lib/rankings";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Los mejores accesorios para coche eléctrico: comparativas y rankings",
  descripcion: "Artículos «Los mejores…» de Chollo Voltio: aspiradores, infladores, cables Tipo 2, dashcam, balizas V16, alfombrillas por modelo y más, con el precio de hoy en Amazon.es.",
  ruta: "/mejores",
});

const GRUPOS = ["Carga y energía", "Seguridad y viaje", "Interior", "Por modelo", "Por precio"] as const;

export default function IndiceMejores() {
  const lista = publicables(RANKINGS);
  return (
    <main className="mx-auto flex w-full max-w-[1250px] flex-1 flex-col gap-7 px-4 py-6">
      <Migas migas={[{ nombre: "Los mejores", ruta: "/mejores" }]} />
      <section className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-3xl font-semibold">Los mejores accesorios para tu eléctrico</h1>
        <p className="text-texto-suave">
          {lista.length} comparativas con los productos de Amazon.es ordenados por lo que anuncia cada ficha y el precio de hoy (
          {formatoFecha(ULTIMA_REVISION)}). Sin notas inventadas: lo que no consta, lo decimos.
        </p>
      </section>
      {GRUPOS.map((g) => {
        const delGrupo = lista.filter((r) => r.grupo === g);
        if (delGrupo.length === 0) return null;
        return (
          <section key={g} className="flex flex-col gap-3">
            <h2 className="text-2xl font-semibold">{g}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {delGrupo.map((r) => {
                const puestos = ranking(r);
                const primero = puestos[0]!;
                const min = Math.min(...puestos.map((p) => finalDe(p.c)));
                return (
                  <li key={r.slug}>
                    <Link href={`/mejores/${r.slug}`} className="flex h-full gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-3 hover:border-verde-boton">
                      <span className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-white">
                        <Image src={primero.c.foto} alt="" fill sizes="96px" className="object-contain p-1" />
                      </span>
                      <span className="flex flex-col gap-1">
                        <strong className="leading-snug">{r.h1.replace(/^(Los|Las) mejores/, `$1 ${puestos.length} mejores`)}</strong>
                        <span className="text-sm text-texto-suave">{r.resumen}</span>
                        <span className="text-sm text-verde">Desde {formatoEuros(min)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

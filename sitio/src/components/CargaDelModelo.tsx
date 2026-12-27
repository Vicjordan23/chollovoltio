import Link from "@/components/Enlace";
import { COCHES_CARGA, energiaDeRed, FECHA_COCHES, FUENTE_COCHES, potenciaReal, PUNTOS } from "@/lib/carga";

const FILAS = ["schuko", "mono16", "mono32", "tri16"].map((id) => PUNTOS.find((p) => p.id === id)!);

/** «7,5» → «7 h 30 min», redondeado a 5 minutos: es un cálculo, no una prueba. */
function duracion(horas: number): string {
  const min = Math.round((horas * 60) / 5) * 5;
  const h = Math.floor(min / 60);
  return [h > 0 && `${h} h`, min % 60 > 0 && `${min % 60} min`].filter(Boolean).join(" ");
}

/** Cuánto tarda en cargar este coche según el enchufe, por batería. Si no tenemos sus datos, no se pinta. */
export function CargaDelModelo({ modelo, nombre }: { modelo: string; nombre: string }) {
  const coches = COCHES_CARGA.filter((c) => c.modelo === modelo);
  if (coches.length === 0) return null;
  const mono = coches[0]!.fases === 1;
  return (
    <section id="tiempo-de-carga" className="flex scroll-mt-28 flex-col gap-3">
      <h2 className="text-2xl font-semibold">Cuánto tarda en cargar el {nombre}</h2>
      <p className="ancho-texto text-texto-suave">
        Tiempo para pasar del 20 al 80 %.{" "}
        {mono
          ? "Este coche carga con una sola fase, así que un punto trifásico no lo acelera. Con un cable Tipo 2 de 32 A sacas todo lo que admite."
          : `En corriente alterna admite hasta ${coches[0]!.kwAC.toLocaleString("es-ES")} kW, y para llegar ahí hace falta un punto trifásico y un cable Tipo 2 trifásico.`}
      </p>
      <div className="overflow-x-auto rounded-xl border border-borde">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-superficie">
            <tr>
              <th scope="col" className="p-3">Dónde cargas</th>
              {coches.map((c) => (
                <th key={c.id} scope="col" className="p-3">{c.nombre}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FILAS.map((p) => (
              <tr key={p.id} className="border-t border-borde">
                <th scope="row" className="p-3 font-medium">{p.nombre}</th>
                {coches.map((c) => (
                  <td key={c.id} className="p-3">{duracion(energiaDeRed(c.kwh, 20, 80) / potenciaReal(c, p))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ancho-texto text-sm text-texto-suave">
        Cálculo nuestro con un 10 % de pérdidas, no una prueba. Batería útil y potencia de{" "}
        <a href={FUENTE_COCHES} target="_blank" rel="noopener" className="text-verde-boton hover:underline">EV Database</a>, {FECHA_COCHES}.{" "}
        <Link href="/calculadora-carga-coche-electrico" className="font-medium text-verde-boton hover:underline">Calcula también lo que te cuesta</Link>.
      </p>
    </section>
  );
}

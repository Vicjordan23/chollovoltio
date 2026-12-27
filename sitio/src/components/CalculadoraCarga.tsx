"use client";

import Link from "@/components/Enlace";
import { useState } from "react";
import { COCHES_CARGA, energiaDeRed, potenciaReal, PUNTOS } from "@/lib/carga";

const campo = "w-full rounded-lg border border-borde bg-fondo px-3 py-2";
const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const euros = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const decimal = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
const duracion = (h: number) => {
  const minutos = Math.round((h * 60) / 5) * 5;
  const horas = Math.floor(minutos / 60);
  return horas ? `${horas} h${minutos % 60 ? ` ${minutos % 60} min` : ""}` : `${minutos} min`;
};

/** Tiempo y coste de una carga en alterna según el coche y el enchufe. Todo se calcula en el navegador. */
export function CalculadoraCarga({ modelos, guiaPortatil }: { modelos: string[]; guiaPortatil: boolean }) {
  const [id, setId] = useState("kia-ev3-81");
  const [propia, setPropia] = useState("50");
  const [fases, setFases] = useState<1 | 3>(3);
  const [puntoId, setPunto] = useState("mono32");
  const [desde, setDesde] = useState(20);
  const [hasta, setHasta] = useState(80);
  const [precio, setPrecio] = useState("0,15");

  const elegido = COCHES_CARGA.find((c) => c.id === id);
  const coche = elegido ?? { kwh: num(propia), kwAC: fases === 3 ? 11 : 7.4, fases, modelo: undefined };
  const punto = PUNTOS.find((p) => p.id === puntoId) ?? PUNTOS[0]!;
  const kw = potenciaReal(coche, punto);
  const energia = energiaDeRed(coche.kwh, desde, hasta);
  const monoEnTri = coche.fases === 1 && punto.fases === 3;

  return (
    <section aria-label="Calculadora de carga" className="flex ancho-texto flex-col gap-4 rounded-xl border border-borde bg-superficie p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Tu coche
          <select value={id} onChange={(e) => setId(e.target.value)} className={campo}>
            {COCHES_CARGA.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
            <option value="otro">Otro coche</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Dónde cargas
          <select value={puntoId} onChange={(e) => setPunto(e.target.value)} className={campo}>
            {PUNTOS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </label>
        {!elegido && (
          <>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Batería útil (kWh)
              <input inputMode="decimal" value={propia} onChange={(e) => setPropia(e.target.value)} className={campo} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Carga en alterna de tu coche
              <select value={fases} onChange={(e) => setFases(e.target.value === "3" ? 3 : 1)} className={campo}>
                <option value={1}>Monofásica, hasta 7,4 kW</option>
                <option value={3}>Trifásica, hasta 11 kW</option>
              </select>
            </label>
          </>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Batería al enchufar: {desde} %
          <input type="range" min={0} max={95} step={5} value={desde} onChange={(e) => { const v = Number(e.target.value); setDesde(v); if (v >= hasta) setHasta(v + 5); }} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Hasta: {hasta} %
          <input type="range" min={5} max={100} step={5} value={hasta} onChange={(e) => { const v = Number(e.target.value); setHasta(v); if (v <= desde) setDesde(v - 5); }} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Precio del kWh (€)
          <input inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value)} className={campo} />
          <span className="text-xs font-normal text-texto-suave">El valor inicial es un ejemplo: pon el de tu factura en las horas en que cargas.</span>
        </label>
      </div>
      <div aria-live="polite" className="grid gap-3 sm:grid-cols-3">
        <p className="rounded-lg bg-fondo p-3">
          <span className="block text-sm text-texto-suave">Tarda unas</span>
          <b className="text-xl">{duracion(energia / kw)}</b>
        </p>
        <p className="rounded-lg bg-fondo p-3">
          <span className="block text-sm text-texto-suave">Cuesta unos</span>
          <b className="text-xl">{euros(energia * num(precio))}</b>
        </p>
        <p className="rounded-lg bg-fondo p-3">
          <span className="block text-sm text-texto-suave">Carga a</span>
          <b className="text-xl">{decimal(kw)} kW</b>
        </p>
      </div>
      <div className="flex flex-col gap-2 text-sm">
        {monoEnTri && <p>Tu coche solo usa una fase, así que en un punto trifásico aprovecha una de las tres.</p>}
        <p>
          <b>Qué necesitas:</b>{" "}
          {puntoId === "schuko" ? (
            <>
              un{" "}
              {guiaPortatil ? <Link href="/guias/cargador-portatil-coche-electrico-cual-comprar" className="text-verde-boton hover:underline">cargador portátil</Link> : "cargador portátil"} con clavija Schuko. El cable Tipo 2 de los postes no sirve aquí.
            </>
          ) : coche.fases === 1 ? (
            <>un cable Tipo 2 monofásico de 32 A (7,4 kW). Uno trifásico también funciona, pero no carga más rápido.</>
          ) : (
            <>un cable Tipo 2 trifásico de 32 A (22 kW). Con uno de 16 A, en un punto monofásico te quedarías en 3,7 kW.</>
          )}
        </p>
        {coche.modelo && modelos.includes(coche.modelo) && (
          <p>
            <Link href={`/modelo/${coche.modelo}`} className="text-verde-boton hover:underline">
              Ver accesorios para tu coche →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

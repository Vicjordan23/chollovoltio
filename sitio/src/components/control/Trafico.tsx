"use client";

import { useCallback, useEffect, useState } from "react";
import { DIAS_SEMANA, type resumirTrafico, type totales } from "@/lib/trafico";

export type DatosTrafico = ReturnType<typeof resumirTrafico> & { recortado: boolean; anterior: ReturnType<typeof totales> };

const PERIODOS = [["hoy", "Hoy"], ["ayer", "Ayer"], ["7", "7 d"], ["30", "30 d"], ["90", "90 d"], ["365", "1 año"]];
const hoyMadrid = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const num = (v: number) => v.toLocaleString("es-ES");
const dia = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
const REGIONES = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["es"], { type: "region" }) : null;
const pais = (c: string) => {
  try {
    return REGIONES?.of(c.toUpperCase()) ?? c;
  } catch {
    return c;
  }
};

/** Lectura del panel de tráfico para el periodo elegido; la comparten las pestañas. */
export function useTrafico(token: string, refresco: number) {
  const [periodo, setPeriodo] = useState("hoy");
  const [datos, setDatos] = useState<(DatosTrafico & { periodo: string }) | null>(null);
  const [error, setError] = useState("");
  const cargar = useCallback(async () => {
    const r = await fetch(`/api/admin/trafico?periodo=${periodo}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
    const j = ((await r?.json().catch(() => ({}))) ?? {}) as DatosTrafico & { error?: string };
    if (r?.ok) setDatos({ ...j, periodo });
    setError(r?.ok ? "" : (j.error ?? "No se pudo cargar el tráfico."));
  }, [periodo, token]);
  useEffect(() => {
    queueMicrotask(() => void cargar());
  }, [cargar, refresco]);
  return { periodo, setPeriodo, datos: datos?.periodo === periodo ? datos : null, error };
}

/** Botones de periodo más «Fechas», para elegir un rango propio y ver el acumulado. */
export function Periodos({ periodo, cambiar }: { periodo: string; cambiar: (p: string) => void }) {
  const [a, b] = periodo.includes("_") ? periodo.split("_") : [];
  const [abierto, setAbierto] = useState(!!a);
  const [desde, setDesde] = useState(a ?? `${hoyMadrid().slice(0, 8)}01`);
  const [hasta, setHasta] = useState(b ?? hoyMadrid());
  return (
    <div className="ctl-ancha">
      <div className="ctl-seg" role="group" aria-label="Periodo">
        {PERIODOS.map(([id, t]) => (
          <button key={id} aria-pressed={periodo === id} onClick={() => { setAbierto(false); cambiar(id!); }}>{t}</button>
        ))}
        <button aria-pressed={!!a} aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>Fechas</button>
      </div>
      {abierto && (
        <form className="ctl-form" onSubmit={(e) => { e.preventDefault(); cambiar([desde, hasta].sort().join("_")); }}>
          <label className="ctl-campo">
            Desde
            <input className="ctl-input" type="date" required value={desde} max={hoyMadrid()} onChange={(e) => setDesde(e.target.value)} />
          </label>
          <label className="ctl-campo">
            Hasta
            <input className="ctl-input" type="date" required value={hasta} max={hoyMadrid()} onChange={(e) => setHasta(e.target.value)} />
          </label>
          <button className="ctl-btn">Ver acumulado</button>
        </form>
      )}
    </div>
  );
}

function Cifra({ titulo, valor, antes, periodo }: { titulo: string; valor: number; antes: number; periodo: string }) {
  const cambio = antes ? Math.round(((valor - antes) / antes) * 100) : null;
  return (
    <div>
      <div className="ctl-big">{num(valor)}</div>
      <small>{titulo}</small>
      <div className="ctl-sub" style={cambio ? { color: cambio > 0 ? "var(--c-ok)" : "var(--c-bad)" } : undefined}>
        {cambio === null ? "sin dato anterior" : `${cambio > 0 ? "▲ +" : cambio < 0 ? "▼ " : "= "}${num(cambio)} % (${periodo === "hoy" ? "ayer a esta hora" : "periodo anterior"}: ${num(antes)})`}
      </div>
    </div>
  );
}

export function Cifras({ d, periodo }: { d: DatosTrafico; periodo: string }) {
  const entre = (a: number, b: number) => (b ? (a / b).toLocaleString("es-ES", { maximumFractionDigits: 1 }) : "—");
  return (
    <section className="ctl-card ctl-ancha">
      <h2>Frente al periodo anterior</h2>
      <div className="ctl-kpis">
        <Cifra titulo="visitas" valor={d.total.entradas} antes={d.anterior.entradas} periodo={periodo} />
        <Cifra titulo="páginas vistas" valor={d.total.paginas} antes={d.anterior.paginas} periodo={periodo} />
        <Cifra titulo="clics a Amazon" valor={d.total.clics} antes={d.anterior.clics} periodo={periodo} />
        <Cifra titulo="a la cesta" valor={d.total.cestas} antes={d.anterior.cestas} periodo={periodo} />
        <div><div className="ctl-big">{entre(d.total.paginas, d.total.entradas)}</div><small>páginas por visita</small></div>
        <div><div className="ctl-big">{d.total.entradas ? `${num(Math.round((d.total.clics / d.total.entradas) * 100))} %` : "—"}</div><small>clics por visita</small></div>
      </div>
      {d.recortado && <div className="ctl-upd">Periodo muy grande: solo se cuentan las filas más recientes.</div>}
    </section>
  );
}

export function Lista({ titulo, filas, vacio = "Sin datos en este periodo.", nota, ancha }: { titulo: string; filas: { nombre: string; n: number; extra?: string }[]; vacio?: string; nota?: string; ancha?: boolean }) {
  const max = Math.max(1, ...filas.map((f) => f.n));
  const total = filas.reduce((a, f) => a + f.n, 0);
  return (
    <section className={`ctl-card${ancha ? " ctl-ancha" : ""}`}>
      <h2>{titulo}</h2>
      <div className="ctl-lista">
        {filas.map((f) => (
          <div className="ctl-li" key={f.nombre}>
            <span style={{ overflowWrap: "anywhere" }}>{f.nombre}{f.extra && <small className="ctl-sub"> · {f.extra}</small>}</span>
            <b>{num(f.n)} <small className="ctl-sub">{Math.round((f.n / total) * 100)} %</small></b>
            <div className="ctl-bar rojo"><span style={{ "--v": f.n / max } as React.CSSProperties} /></div>
          </div>
        ))}
        {!filas.length && <div className="ctl-vacio">{vacio}</div>}
      </div>
      {nota && <div className="ctl-upd">{nota}</div>}
    </section>
  );
}

export function Columnas({ titulo, datos, ancha }: { titulo: string; datos: { etiqueta: string; v: number }[]; ancha?: boolean }) {
  const max = Math.max(1, ...datos.map((x) => x.v));
  return (
    <section className={`ctl-card${ancha ? " ctl-ancha" : ""}`}>
      <h2>{titulo}</h2>
      <div className={`ctl-cols${datos.length > 60 ? " densa" : ""}`} role="img" aria-label={titulo}>
        {datos.map((x) => (
          <span key={x.etiqueta} title={`${x.etiqueta}: ${num(x.v)}`}><i style={{ "--v": x.v / max } as React.CSSProperties} /></span>
        ))}
      </div>
      <div className="ctl-fila ctl-eje"><span>{datos[0]?.etiqueta}</span><span>máx. {num(max)}</span><span>{datos[datos.length - 1]?.etiqueta}</span></div>
    </section>
  );
}

export function PestanaTrafico({ d }: { d: DatosTrafico }) {
  return (
    <>
      <Lista ancha titulo="Clics por modelo de coche" filas={d.modelos} vacio="Nadie ha pulsado el filtro en este periodo." nota="Pulsaciones en «¿Qué coche tienes?» de la portada. Son clics, no personas distintas." />
      <Columnas titulo="Páginas vistas hora a hora" datos={d.horas.map((v, h) => ({ etiqueta: `${h} h`, v }))} />
      <Columnas titulo="Clics a Amazon hora a hora" datos={d.horasClics.map((v, h) => ({ etiqueta: `${h} h`, v }))} />
      {d.dias.length > 1 && (
        <>
          <Columnas titulo="Visitas por día" datos={d.dias.map((x) => ({ etiqueta: dia(x.dia), v: x.entradas }))} />
          <Columnas titulo="Clics a Amazon por día" datos={d.dias.map((x) => ({ etiqueta: dia(x.dia), v: x.clics }))} />
          <Columnas titulo="Según el día de la semana" datos={d.semana.map((v, i) => ({ etiqueta: DIAS_SEMANA[i]!, v }))} />
        </>
      )}
      <Lista titulo="Móvil u ordenador" filas={d.aparatos} vacio="Se anota desde el 10/12 por la noche." />
      <Lista titulo="Países" filas={d.paises.map((p) => ({ nombre: pais(p.nombre), n: p.n }))} vacio="Se anota desde el 10/12 por la noche." nota="Sirve para decidir si merece la pena la versión en inglés o para Latinoamérica." />
      <Lista
        ancha
        titulo="Qué hace la gente de cada país"
        filas={d.detallePaises.map((p) => ({
          nombre: pais(p.pais),
          n: p.entradas,
          extra: `${p.movil} desde móvil · ${p.paginas} páginas · ${p.clics} clics a Amazon · llegan de ${p.origenes.map((o) => `${o.nombre} ${o.n}`).join(", ")} · entran por ${p.entra.map((o) => `${o.nombre} ${o.n}`).join(", ")}`,
        }))}
        nota="Clics y páginas por país se anotan desde el 12/12."
      />
      <section className="ctl-card ctl-ancha">
        <h2>Robots</h2>
        <p className="ctl-nota">
          No cuentan en ninguna cifra: <b>{num(d.robots)}</b> páginas o clics de centros de datos y revisiones de Meta, y <b>{num(d.clicsEnRafaga)}</b> clics en ráfaga (6 o más productos en pocos segundos).
        </p>
      </section>
    </>
  );
}

export function PestanaOrigen({ d }: { d: DatosTrafico }) {
  return (
    <>
      <Lista
        ancha
        titulo="De dónde llegan las visitas"
        filas={d.detalleOrigenes.map((o) => ({ nombre: o.nombre, n: o.n }))}
        nota="«Directo o sin dato» incluye quien escribe la dirección, los enlaces de bio sin marca y las apps que no dicen de dónde vienen."
      />
      <Lista titulo="Canales de Telegram que traen visitas" filas={d.telegram} vacio="Los enlaces a la web ya van marcados con su canal: aparecerán con las próximas publicaciones." nota="«sin canal» = enlaces antiguos o t.me sin marca. Los botones de compra van directos a la tienda y no pasan por la web." />
      <Lista titulo="Campañas y canales" filas={d.campanas.slice(0, 20)} />
    </>
  );
}

export function PestanaContenido({ d }: { d: DatosTrafico }) {
  return (
    <>
      <Lista titulo="Zonas de la web" filas={d.secciones} />
      <Lista titulo="Categorías más vistas" filas={d.categorias} nota="Las 19 páginas principales: las flojas son las primeras a mejorar." />
      <Lista titulo="Guías más vistas" filas={d.guias} />
      <Lista titulo="Páginas más vistas" filas={d.paginas} />
      <Lista titulo="Por dónde entran" filas={d.entradas} />
      <Lista titulo="Lo que buscan en la web" filas={d.busquedas} vacio="Nadie ha usado el buscador en este periodo." nota="Cada búsqueda repetida es una idea de guía o de producto." />
    </>
  );
}

export function PestanaProductos({ d }: { d: DatosTrafico }) {
  return (
    <>
      <Lista titulo="Productos en los que pinchan" filas={d.productos} vacio="Sin clics en el periodo." />
    </>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { Columnas, Periodos } from "./Trafico";

/** Secciones Afiliados, Redes y Moderación del panel /admin. Solo cifras reales: lo que no hay sale vacío, nunca inventado. */

const NOMBRE: Record<string, string> = Object.fromEntries([["principal", "CholloVoltio"]]);
const REDES = [
  { id: "instagram", texto: "Instagram" },
  { id: "facebook", texto: "Facebook" },
  { id: "tiktok", texto: "TikTok" },
  { id: "youtube", texto: "YouTube" },
  { id: "pinterest", texto: "Pinterest" },
];

const hora = (d: Date) => d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
const hoy = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const euros = (cents: number) => (cents / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const diaCorto = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
const num = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toLocaleString("es-ES"));
const n = (i: number) => ({ "--n": i }) as React.CSSProperties;

/** GET autenticado con estado de carga, error y hora de la última lectura. */
function useDatos<T>(url: string, token: string) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [cuando, setCuando] = useState<Date | null>(null);
  const cargar = useCallback(async () => {
    setError("");
    try {
      const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const j = (await r.json().catch(() => ({}))) as T & { error?: string };
      if (!r.ok) return setError(j.error ?? "No se pudieron leer los datos.");
      setDatos(j);
      setCuando(new Date());
    } catch {
      setError("Sin conexión. Pulsa actualizar.");
    }
  }, [url, token]);
  useEffect(() => {
    queueMicrotask(() => void cargar());
  }, [cargar]);
  return { datos, error, cuando, cargar };
}

/* ───────────── Afiliados ───────────── */

interface Ingreso { id: number; fecha: string; tienda: string; clics_tienda: number; pedidos: number; ventas_cents: number; comision_cents: number; estado: string; notas: string | null }
interface Programa { clics: number; pedidos: number; ventas: number; comision: number; incompleto: boolean }
interface Fila { clics: number; cestas: number; programa: Programa | null }
interface DatosAfiliados {
  periodo: string;
  visitas?: { entradas: number | null; paginas: number | null };
  primerDia: string | null;
  fechaDesde: string;
  fechaHasta: string;
  dias: (Fila & { dia: string })[];
  tiendas: (Fila & { tienda: string })[];
  total: Fila;
  chollos: { slug: string; titulo: string | null; tienda: string | null; clics: number; cestas: number }[];
  ingresos: Ingreso[];
  resumenes: Ingreso[];
  ultimos: Record<string, string>;
  horas: number[];
  ofertas: { slug: string; titulo: string; ahora: number; antes: number; pct: number; flash: boolean; clics: number }[];
  catalogo: { productos: number; revisado: string; fechaOfertas: string; sinStock: number; flash: number };
  cola: { que: string; nombre: string; clics: number }[];
}

const cuenta = (n: number | null | undefined) => (n == null ? "—" : num(n));
/** a de b en %: «—» si falta un dato o b es 0. */
const porcentaje = (a: number | null | undefined, b: number | null | undefined) => (a == null || !b ? "—" : `${((a / b) * 100).toLocaleString("es-ES", { maximumFractionDigits: 1 })} %`);

function TablaCifras({ primera, filas, total }: { primera: string; filas: (Fila & { clave: string; nombre: string })[]; total: Fila }) {
  const celdas = (c: Fila) => (
    <>
      <b role="cell">{num(c.clics)}</b>
      <b role="cell">{num(c.cestas)}</b>
    </>
  );
  return (
    <div className="ctl-scroll">
      <div className="ctl-tabla ctl-tres" role="table">
        <div className="ctl-tr ctl-th" role="row"><span role="columnheader">{primera}</span><span role="columnheader">Clics a Amazon</span><span role="columnheader">A la cesta</span></div>
        {filas.map((f) => (
          <div className="ctl-tr" role="row" key={f.clave}><span role="cell">{f.nombre}</span>{celdas(f)}</div>
        ))}
        <div className="ctl-tr ctl-total" role="row"><span role="cell">Total</span>{celdas(total)}</div>
      </div>
    </div>
  );
}

const Kpi = ({ valor, texto }: { valor: string; texto: string }) => (
  <div><div className="ctl-big">{valor}</div><small>{texto}</small></div>
);

/** Pedidos y comisión: Amazon no los da por API, se copian del informe de Afiliados. */
function Ingresos({ datos, token, guardado }: { datos: DatosAfiliados | null; token: string; guardado: () => void }) {
  const [form, setForm] = useState({ fecha: hoy(), clics_tienda: "", pedidos: "", ventas: "", comision: "" });
  const [estado, setEstado] = useState("");
  const p = datos?.total.programa ?? null;
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado("Guardando…");
    const r = await fetch("/api/admin/afiliados", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ ...form, tienda: "amazon" }) }).catch(() => null);
    setEstado(r?.ok ? "Guardado." : "No se pudo guardar.");
    if (r?.ok) guardado();
  };
  const campo = (k: "clics_tienda" | "pedidos" | "ventas" | "comision", t: string) => (
    <label className="ctl-campo">
      {t}
      <input className="ctl-input" inputMode="decimal" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value.replace(",", ".").replace(/[^0-9.]/g, "") })} />
    </label>
  );
  return (
    <section className="ctl-card ctl-ancha">
      <h2>Ventas en Amazon</h2>
      <div className="ctl-kpis">
        <Kpi valor={p ? euros(p.comision) : "—"} texto="comisión" />
        <Kpi valor={p ? euros(p.ventas) : "—"} texto="ventas" />
        <Kpi valor={p ? num(p.pedidos) : "—"} texto="artículos pedidos" />
        <Kpi valor={p ? num(p.clics) : "—"} texto="clics según Amazon" />
        <Kpi valor={p ? porcentaje(p.pedidos, p.clics) : "—"} texto="clics que compran" />
        <Kpi valor={p && p.clics ? euros(p.comision / p.clics) : "—"} texto="comisión por clic" />
      </div>
      <details className="ctl-plegable">
        <summary>Anotar un día del informe de Amazon Afiliados</summary>
        <form onSubmit={guardar} className="ctl-form">
          <label className="ctl-campo">
            Fecha
            <input className="ctl-input" type="date" required value={form.fecha} max={hoy()} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
          </label>
          {campo("clics_tienda", "Clics")}
          {campo("pedidos", "Artículos pedidos")}
          {campo("ventas", "Ventas (€)")}
          {campo("comision", "Comisión (€)")}
          <button className="ctl-btn">Guardar</button>
        </form>
        {estado && <p className="ctl-nota" role="status">{estado}</p>}
      </details>
      <div className="ctl-upd">«—» = no hay datos anotados en este periodo (no significa cero). Apúntalos a mano desde el informe de las etiquetas chollovoltioweb-21 y chollovoltiotg-21 de Amazon Afiliados.</div>
    </section>
  );
}

export function SeccionAfiliados({ token, primera, extra, refresco = 0, periodo, setPeriodo }: { token: string; primera: boolean; extra?: React.ReactNode; refresco?: number; periodo: string; setPeriodo: (p: string) => void }) {
  const { datos, error, cuando, cargar } = useDatos<DatosAfiliados>(`/api/admin/afiliados?periodo=${periodo}`, token);
  useEffect(() => {
    if (refresco > 0) queueMicrotask(() => void cargar());
  }, [refresco, cargar]);
  const listos = datos && datos.periodo === periodo ? datos : null;
  const unDia = listos ? listos.fechaDesde === listos.fechaHasta : true;
  const k = (f: (d: DatosAfiliados) => string) => (listos ? f(listos) : "…");
  return (
    <div className={`ctl-grid dos${primera ? " ctl-entra" : ""}`}>
      <Periodos periodo={periodo} cambiar={setPeriodo} />
      {error && <p className="ctl-error ctl-ancha">{error}</p>}

      <section className="ctl-card ctl-ancha" style={n(0)}>
        <h2>Resumen {listos ? (unDia ? `· ${diaCorto(listos.fechaDesde)}` : `· ${diaCorto(listos.fechaDesde)} – ${diaCorto(listos.fechaHasta)}`) : ""}</h2>
        <div className="ctl-kpis">
          <Kpi valor={k((d) => cuenta(d.visitas?.entradas))} texto="visitas" />
          <Kpi valor={k((d) => cuenta(d.visitas?.paginas))} texto="páginas vistas" />
          <Kpi valor={k((d) => num(d.total.clics))} texto="clics a Amazon" />
          <Kpi valor={k((d) => num(d.total.cestas))} texto="de ellos, a la cesta" />
          <Kpi valor={k((d) => porcentaje(d.total.clics, d.visitas?.entradas))} texto="clics por visita" />
          <Kpi valor={k((d) => porcentaje(d.total.cestas, d.total.clics))} texto="clics que van a cesta" />
        </div>
        <div className="ctl-upd">
          {cuando ? `Actualizado a las ${hora(cuando)}. ` : "Cargando… "}
          {periodo.includes("_") && listos?.primerDia ? `La web tiene datos desde el ${diaCorto(listos.primerDia)}; antes no se contaba. ` : ""}
          Lo cuenta la propia web, sin cookies, sin tus navegadores excluidos y sin robots. Los clics de Telegram y redes van directos a Amazon y no salen aquí.
        </div>
      </section>

      {listos && <Columnas ancha titulo="Clics a Amazon hora a hora" datos={listos.horas.map((v, h) => ({ etiqueta: `${h} h`, v }))} />}

      <Ingresos datos={listos} token={token} guardado={() => void cargar()} />

      {extra}

      <section className="ctl-card ctl-ancha" style={n(2)}>
        <h2>Qué crear ahora</h2>
        <div className="ctl-lista">
          {(listos?.cola ?? []).map((c) => (
            <div className="ctl-fila ctl-top10" key={c.que + c.nombre}>
              <span><span className="ctl-fase">{c.que}</span> {c.nombre}</span>
              <b>{c.clics}</b>
            </div>
          ))}
          {listos && !listos.cola.length && <div className="ctl-vacio">Todavía nada: hace falta un producto con 3 clics en 7 días, o 2 de la misma categoría.</div>}
        </div>
        <div className="ctl-upd">Según los clics a Amazon de los últimos 7 días.</div>
      </section>

      <section className="ctl-card" style={n(2)}>
        <h2>Chollos de hoy {listos && <span className="ctl-fase">{listos.ofertas.length}</span>}</h2>
        <div className="ctl-lista">
          {(listos?.ofertas ?? []).map((o) => (
            <div className="ctl-fila ctl-top10" key={o.slug}>
              <a href={`/chollo/${o.slug}`} target="_blank" rel="noreferrer">
                {o.titulo}
                <small className="ctl-sub"> · −{o.pct} % · {euros(o.ahora)}{o.flash ? " · flash" : ""}</small>
              </a>
              <b>{o.clics}</b>
            </div>
          ))}
          {listos && !listos.ofertas.length && <div className="ctl-vacio">Hoy no hay descuentos o aún no se han revisado los precios.</div>}
        </div>
        <div className="ctl-upd">La cifra de la derecha son los clics a Amazon del periodo elegido.</div>
      </section>

      <section className="ctl-card" style={n(3)}>
        <h2>Chollos más pulsados</h2>
        <div className="ctl-lista">
          {(listos?.chollos ?? []).slice(0, 15).map((c, i) => (
            <div className="ctl-fila ctl-top10" key={c.slug}>
              <a href={`/chollo/${c.slug}`} target="_blank" rel="noreferrer"><small className="ctl-sub">{i + 1}.</small> {c.titulo ?? c.slug}</a>
              <b>{c.clics}{c.cestas > 0 && <small className="ctl-sub"> ({c.cestas} cesta)</small>}</b>
            </div>
          ))}
          {listos && !listos.chollos.length && <div className="ctl-vacio">Sin clics en este periodo.</div>}
        </div>
      </section>

      <section className="ctl-card ctl-ancha" style={n(4)}>
        <h2>Catálogo Amazon</h2>
        <div className="ctl-kpis">
          <Kpi valor={k((d) => num(d.catalogo.productos))} texto="productos publicados" />
          <Kpi valor={k((d) => num(d.ofertas.length))} texto="chollos hoy" />
          <Kpi valor={k((d) => num(d.catalogo.flash))} texto="ofertas flash de Amazon" />
          <Kpi valor={k((d) => num(d.catalogo.sinStock))} texto="sin stock" />
          <Kpi valor={k((d) => diaCorto(d.catalogo.revisado))} texto="precios revisados" />
        </div>
        {listos && listos.catalogo.revisado < hoy() && <p className="ctl-error">Los precios de hoy todavía no se han cargado (se revisan varias veces al día).</p>}
        {listos && !unDia && (
          <details className="ctl-plegable">
            <summary>Clics día a día</summary>
            <TablaCifras primera="Día" filas={listos.dias.map((f) => ({ ...f, clave: f.dia, nombre: diaCorto(f.dia) }))} total={listos.total} />
          </details>
        )}
      </section>
    </div>
  );
}

/* ───────────── Redes ───────────── */

interface DatosRedes {
  telegram: { id: string; usuario: string; suscriptores: number | null; vistas: number | null; posts: number }[];
  metricas: { fecha: string; red: string; seguidores: number | null; vistas: number | null; interacciones: number | null }[];
  aviso: string | null;
}

export function SeccionRedes({ token, primera }: { token: string; primera: boolean }) {
  const { datos, error, cuando, cargar } = useDatos<DatosRedes>("/api/admin/redes", token);
  const [form, setForm] = useState({ red: "instagram", fecha: hoy(), seguidores: "", vistas: "", interacciones: "" });
  const [guardado, setGuardado] = useState<{ ocupado: boolean; texto: string }>({ ocupado: false, texto: "" });
  const ultima = (red: string) => datos?.metricas.find((m) => m.red === red) ?? null;

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardado({ ocupado: true, texto: "" });
    const r = await fetch("/api/admin/redes", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
    const j = (await r?.json().catch(() => ({}))) as { error?: string };
    setGuardado({ ocupado: false, texto: r?.ok ? "Guardado." : (j.error ?? "No se pudo guardar.") });
    if (r?.ok) void cargar();
  };
  const campo = (k: "seguidores" | "vistas" | "interacciones", t: string) => (
    <label className="ctl-campo">
      {t}
      <input className="ctl-input" inputMode="numeric" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value.replace(/\D/g, "") })} />
    </label>
  );

  return (
    <div className={`ctl-grid dos${primera ? " ctl-entra" : ""}`}>
      {error && <p className="ctl-error ctl-ancha">{error}</p>}
      <section className="ctl-card ctl-ancha" style={n(0)}>
        <h2>Telegram · en directo</h2>
        <div className="ctl-tabla" role="table" aria-label="Canales de Telegram">
          <div className="ctl-tr ctl-th" role="row"><span role="columnheader">Canal</span><span role="columnheader">Suscriptores</span><span role="columnheader">Vistas últimos posts</span></div>
          {(datos?.telegram ?? []).map((c) => (
            <div className="ctl-tr" role="row" key={c.id}>
              <span role="cell">{NOMBRE[c.id] ?? c.usuario}</span>
              <b role="cell">{num(c.suscriptores)}</b>
              <span role="cell">{c.vistas === null ? "—" : `${num(c.vistas)} en ${c.posts}`}</span>
            </div>
          ))}
        </div>
        <div className="ctl-upd">{cuando ? `Actualizado a las ${hora(cuando)} · t.me (público). El principal incluye a Vic y al bot.` : "Cargando…"}</div>
      </section>

      {REDES.map((r, i) => {
        const m = ultima(r.id);
        return (
          <section className="ctl-card" style={n(i + 1)} key={r.id}>
            <h2>{r.texto}</h2>
            <div className="ctl-big">{m ? num(m.seguidores) : "—"}</div>
            <p className="ctl-nota">{m ? `seguidores · vistas ${num(m.vistas)} · interacciones ${num(m.interacciones)}` : "Sin datos todavía."}</p>
            <div className="ctl-upd">{m ? `Dato del ${diaCorto(m.fecha)} (anotado a mano)` : ""}</div>
          </section>
        );
      })}

      <section className="ctl-card ctl-ancha" style={n(6)}>
        <details>
        <summary style={{ cursor: "pointer" }}><h2 style={{ display: "inline" }}>Corregir cifras a mano (opcional)</h2></summary>
        {datos?.aviso && <p className="ctl-error">{datos.aviso}</p>}
        <form onSubmit={guardar} className="ctl-form">
          <label className="ctl-campo">
            Red
            <select className="ctl-input" value={form.red} onChange={(e) => setForm({ ...form, red: e.target.value })}>
              {REDES.map((r) => <option key={r.id} value={r.id}>{r.texto}</option>)}
            </select>
          </label>
          <label className="ctl-campo">
            Fecha
            <input className="ctl-input" type="date" value={form.fecha} max={hoy()} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
          </label>
          {campo("seguidores", "Seguidores")}
          {campo("vistas", "Vistas")}
          {campo("interacciones", "Interacciones")}
          <button className="ctl-btn" disabled={guardado.ocupado}>{guardado.ocupado ? "Guardando…" : "Guardar"}</button>
        </form>
        {guardado.texto && <p className="ctl-nota" role="status" style={{ marginTop: 8 }}>{guardado.texto}</p>}
        </details>
        <div className="ctl-upd">Telegram se lee solo y en directo. Las demás redes aún no se leen solas: sus cifras se anotan arriba, en «Corregir cifras a mano».</div>
      </section>
    </div>
  );
}

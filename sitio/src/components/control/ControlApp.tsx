"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "@/components/Enlace";
import { NO_MEDIR } from "@/lib/no-medir";
import { TELEGRAM_NOMBRE } from "@/lib/telegram";
import { SeccionAfiliados, SeccionRedes } from "./Secciones";
import { Cifras, Periodos, PestanaContenido, PestanaOrigen, PestanaProductos, PestanaTrafico, useTrafico } from "./Trafico";

interface Canal { id: string; suscriptores: number | null }

/** Meta de la prueba de 4 semanas: 100 suscriptores en Telegram. */
const META = 100;
const CLAVE_LOCAL = "chollovoltio-admin";
const PESTANAS = [["resumen", "Resumen"], ["trafico", "Tráfico"], ["origen", "De dónde vienen"], ["contenido", "Contenido"], ["productos", "Productos"], ["telegram", "Telegram y redes"]] as const;
type Pestana = (typeof PESTANAS)[number][0];
const DE_TRAFICO: Pestana[] = ["trafico", "origen", "contenido", "productos"];
const pestanaDe = (hash: string): Pestana => PESTANAS.find(([id]) => `#${id}` === hash)?.[0] ?? "resumen";

const Icono = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

const hora = (d: Date) => d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

/** Este navegador es de Vic: deja de contar en Analytics y en los clics (lo mismo que ?medir=no). */
function noMedir() {
  try {
    localStorage.setItem(NO_MEDIR, "1");
    document.cookie = `${NO_MEDIR}=1; path=/; max-age=63072000; samesite=lax; secure`;
  } catch {
    /* sin almacenamiento */
  }
}

export function ControlApp() {
  const [clave, setClave] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" }).catch(() => {});
    let guardada: string | null = null;
    try {
      guardada = localStorage.getItem(CLAVE_LOCAL);
    } catch {
      /* sin almacenamiento */
    }
    queueMicrotask(() => setClave(guardada));
  }, []);

  const guardar = (c: string | null) => {
    try {
      if (c) localStorage.setItem(CLAVE_LOCAL, c);
      else localStorage.removeItem(CLAVE_LOCAL);
    } catch {
      /* sin almacenamiento: vale solo esta visita */
    }
    setClave(c);
  };

  if (clave === undefined) return <div className="ctl-entrar" aria-busy="true" />;
  if (!clave) return <Entrar entrar={guardar} />;
  return <Panel token={clave} salir={() => guardar(null)} />;
}

/** Entrada con la clave del panel (secreto ADMIN_CLAVE del Worker). Se recuerda en este navegador. */
function Entrar({ entrar }: { entrar: (clave: string) => void }) {
  const [clave, setClave] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  const comprobar = async (e: React.FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setError("");
    const r = await fetch("/api/admin/redes", { headers: { Authorization: `Bearer ${clave.trim()}` }, cache: "no-store" }).catch(() => null);
    setOcupado(false);
    if (r?.ok) return entrar(clave.trim());
    const j = (await r?.json().catch(() => ({}))) as { error?: string } | undefined;
    setError(j?.error ?? "No se pudo comprobar la clave.");
  };

  return (
    <main className="ctl-entrar">
      <form onSubmit={comprobar}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-96.png" alt="" width={56} height={56} />
        <h1>Chollo Voltio Admin</h1>
        <p className="ctl-nota">Acceso privado. Escribe la clave del panel; este navegador la recordará.</p>
        <input className="ctl-input" type="password" required autoComplete="current-password" placeholder="Clave del panel" aria-label="Clave del panel" value={clave} onChange={(e) => setClave(e.target.value)} />
        <button className="ctl-btn" disabled={ocupado || !clave.trim()}>{ocupado ? "Comprobando…" : "Entrar"}</button>
        {error && <p className="ctl-error" role="alert">{error}</p>}
      </form>
    </main>
  );
}

function Panel({ token, salir }: { token: string; salir: () => void }) {
  const [estado, setEstado] = useState<"cargando" | "ok" | "no-admin" | "error">("cargando");
  const [canales, setCanales] = useState<Canal[]>([]);
  const [cuando, setCuando] = useState<Date | null>(null);
  const [version, setVersion] = useState(0);
  const [pestana, setPestana] = useState<Pestana>("resumen");
  const trafico = useTrafico(token, version);
  useEffect(() => {
    queueMicrotask(() => setPestana(pestanaDe(window.location.hash)));
  }, []);
  const ir = (p: Pestana) => {
    setPestana(p);
    history.replaceState(null, "", `#${p}`);
    window.scrollTo(0, 0);
  };
  const cargar = useCallback(async () => {
    setVersion((x) => x + 1);
    try {
      const r = await fetch("/api/admin/redes", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (r.status === 401) return setEstado("no-admin");
      if (!r.ok) return setEstado("error");
      const j = (await r.json()) as { telegram: Canal[] };
      setCanales(j.telegram);
      setCuando(new Date());
      setEstado("ok");
      noMedir();
    } catch {
      setEstado("error");
    }
  }, [token]);

  useEffect(() => {
    // Carga inicial: el estado se actualiza cuando responde la API, no en el cuerpo del efecto.
    queueMicrotask(() => void cargar());
  }, [cargar]);

  if (estado === "no-admin") {
    return (
      <main className="ctl-entrar">
        <div>
          <h1>Sin acceso</h1>
          <p className="ctl-nota">La clave ya no es válida. Vuelve a escribirla.</p>
          <button className="ctl-btn sec" onClick={salir}>Salir</button>
        </div>
      </main>
    );
  }

  const principal = canales.find((c) => c.id === "principal")?.suscriptores ?? null;
  const marca = (
    <Link className="ctl-brand" href="/" aria-label="Ir a la página de inicio de Chollo Voltio">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-96.png" alt="" />
      <div><b>Chollo Voltio</b><small>Admin</small></div>
    </Link>
  );

  const telegram = (
    <>
      <section className="ctl-card" style={{ "--n": 0 } as React.CSSProperties}>
        <h2>Tráfico de la web</h2>
        <p className="ctl-nota">De dónde llegan, qué miran, qué buscan y dónde pinchan.</p>
        <button type="button" className="ctl-enlace" onClick={() => ir("trafico")}>Ver el tráfico completo →</button>
      </section>
      <section className="ctl-card" style={{ "--n": 1 } as React.CSSProperties}>
        <h2>Suscriptores · {TELEGRAM_NOMBRE}</h2>
        <div className="ctl-big">{estado === "cargando" ? "…" : principal ?? "—"}</div>
        <p className="ctl-nota" style={{ marginTop: 6 }}>Cifra pública de Telegram.</p>
        {principal !== null && (
          <>
            <div className="ctl-fila" style={{ marginTop: 12 }}><span>Meta: {META} suscriptores</span><span>{Math.min(100, Math.round((principal / META) * 100))} % · faltan {Math.max(0, META - principal)}</span></div>
            <div className="ctl-bar rojo"><span style={{ "--v": Math.min(1, principal / META) } as React.CSSProperties} /></div>
          </>
        )}
        <div className="ctl-upd">{estado === "error" ? "No se pudo leer Telegram. Pulsa actualizar." : cuando ? `Actualizado a las ${hora(cuando)} · t.me (público)` : "Cargando…"}</div>
      </section>
    </>
  );

  return (
    <div className="ctl-app">
      <nav className="ctl-side" aria-label="Secciones y cuenta">
        {marca}
        {PESTANAS.map(([id, t]) => (
          <button key={id} aria-current={pestana === id ? "page" : undefined} onClick={() => ir(id)}>{t}</button>
        ))}
        <div className="ctl-pie">
          <button className="ctl-enlace" style={{ margin: 0, padding: 0 }} onClick={salir}>Salir</button>
        </div>
      </nav>

      <main className="ctl-main">
        <header className="ctl-top">
          {marca}
          <button className="ctl-icono" aria-label="Actualizar" onClick={() => void cargar()}>
            <Icono><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></Icono>
          </button>
        </header>
        <nav className="ctl-seg ctl-pestanas" aria-label="Secciones del panel">
          {PESTANAS.map(([id, t]) => (
            <button key={id} aria-pressed={pestana === id} onClick={() => ir(id)}>{t}</button>
          ))}
        </nav>
        {pestana === "resumen" && <SeccionAfiliados token={token} primera={false} refresco={version} extra={telegram} periodo={trafico.periodo} setPeriodo={trafico.setPeriodo} />}
        {DE_TRAFICO.includes(pestana) && (
          <div className="ctl-grid dos">
            <Periodos periodo={trafico.periodo} cambiar={trafico.setPeriodo} />
            {trafico.error && <p className="ctl-error ctl-ancha">{trafico.error}</p>}
            {!trafico.datos ? (
              !trafico.error && <div className="ctl-vacio ctl-ancha">Cargando…</div>
            ) : (
              <>
                <Cifras d={trafico.datos} periodo={trafico.periodo} />
                {pestana === "trafico" && <PestanaTrafico d={trafico.datos} />}
                {pestana === "origen" && <PestanaOrigen d={trafico.datos} />}
                {pestana === "contenido" && <PestanaContenido d={trafico.datos} />}
                {pestana === "productos" && <PestanaProductos d={trafico.datos} />}
              </>
            )}
          </div>
        )}
        {pestana === "telegram" && (
          <>
            <div className="ctl-grid dos" style={{ marginBottom: 12 }}>{telegram}</div>
            <SeccionRedes token={token} primera={false} />
          </>
        )}
      </main>
    </div>
  );
}

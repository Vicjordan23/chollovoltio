"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

/** Entrada del índice /indice-busqueda.json: slug, título, texto extra, precio final (céntimos), foto, tienda. */
type Fila = [string, string, string, number, string, string];

let indice: Promise<Fila[]> | null = null;
const cargar = () => (indice ??= fetch("/indice-busqueda.json").then((r) => r.json() as Promise<Fila[]>).catch(() => ((indice = null), [])));
const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const euros = (c: number) => (c / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

/**
 * Buscador con resultados mientras escribes (08/12/2026). El índice es un JSON estático que se descarga al tocar el campo:
 * no carga el servidor. Sin JavaScript sigue siendo el formulario GET a /buscar.
 */
export function BuscadorInstantaneo({ valor = "", className = "" }: { valor?: string; className?: string }) {
  const [q, setQ] = useState(valor);
  const [filas, setFilas] = useState<Fila[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const caja = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    const fuera = (e: MouseEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    return () => document.removeEventListener("mousedown", fuera);
  }, []);

  const resultados = useMemo(() => {
    const partes = norm(q).split(/\s+/).filter((p) => p.length > 1);
    if (partes.length === 0) return [];
    const salida: { f: Fila; n: number }[] = [];
    for (const f of filas) {
      const titulo = norm(f[1]);
      const todo = `${titulo} ${norm(f[2])}`;
      if (!partes.every((p) => todo.includes(p))) continue;
      // Más arriba: coincidencias en el título y productos de Amazon (la tienda que da las ventas).
      const n = partes.filter((p) => titulo.includes(p)).length * 2 + (f[5] === "Amazon" ? 1 : 0);
      salida.push({ f, n });
    }
    return salida.sort((a, b) => b.n - a.n).slice(0, 7).map((x) => x.f);
  }, [q, filas]);

  const ir = (slug: string) => {
    setAbierto(false);
    router.push(`/chollo/${slug}`);
  };

  return (
    <form
      ref={caja}
      action="/buscar"
      method="get"
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        if (activo >= 0 && resultados[activo]) {
          e.preventDefault();
          ir(resultados[activo]![0]);
        }
      }}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-texto" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        name="q"
        aria-label="Buscar chollos"
        type="search"
        value={q}
        placeholder="Busca: cable tipo 2, baliza V16, alfombrillas…"
        maxLength={80}
        enterKeyHint="search"
        autoComplete="off"
        role="combobox"
        aria-expanded={abierto && resultados.length > 0}
        aria-controls="resultados-busqueda"
        onFocus={() => {
          setAbierto(true);
          void cargar().then(setFilas);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setActivo(-1);
          setAbierto(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActivo((a) => Math.min(a + 1, resultados.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActivo((a) => Math.max(a - 1, -1));
          } else if (e.key === "Escape") setAbierto(false);
        }}
        className="h-10 w-full rounded border border-white/35 bg-superficie pl-10 pr-4 text-sm text-texto outline-none placeholder:text-texto-suave focus:border-verde-boton"
      />
      {abierto && resultados.length > 0 && (
        <ul id="resultados-busqueda" role="listbox" className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-borde bg-superficie text-texto shadow-xl sm:min-w-[28rem]">
          {resultados.map((f, i) => (
            <li key={f[0]} role="option" aria-selected={i === activo}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ir(f[0])}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-black/5 ${i === activo ? "bg-black/5" : ""}`}
              >
                <span className="relative size-11 shrink-0 overflow-hidden rounded bg-white">
                  {f[4] && (
                    // eslint-disable-next-line @next/next/no-img-element -- miniatura directa del CDN de la tienda, sin pasar por el optimizador
                    <img src={f[4].startsWith("http") ? f[4] : `https://m.media-amazon.com/images/I/${f[4]}._AC_SL160_.jpg`} alt="" loading="lazy" className="size-full object-contain p-0.5" />
                  )}
                </span>
                <span className="line-clamp-2 flex-1">{f[1]}</span>
                <span className="flex shrink-0 flex-col items-end">
                  <b className="tabular-nums">{euros(f[3])}</b>
                  <span className="text-xs text-texto-suave">{f[5]}</span>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="submit" className="w-full border-t border-borde px-3 py-2 text-left text-sm font-semibold text-verde-boton hover:bg-black/5">
              Ver todos los resultados de «{q}» →
            </button>
          </li>
        </ul>
      )}
    </form>
  );
}

/** Pinta **negrita** y convierte cada nota [^n] en un enlace a la fuente n del final de la página. */
export function TextoNotas({ texto }: { texto: string }) {
  return texto.split(/(\*\*.+?\*\*|\[\^\d+\])/).map((t, i) => {
    if (t.startsWith("**")) return <strong key={i}>{t.slice(2, -2)}</strong>;
    const n = /^\[\^(\d+)\]$/.exec(t)?.[1];
    if (!n) return t;
    return (
      <sup key={i}>
        <a href={`#fuente-${n}`} aria-label={`Fuente ${n}`} className="px-0.5 text-verde-boton hover:underline">{n}</a>
      </sup>
    );
  });
}

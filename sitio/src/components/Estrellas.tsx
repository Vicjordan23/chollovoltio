/** Estrellas de 0 a 5 con relleno proporcional. */
export function Estrellas({ media, opiniones }: { media: number; opiniones: number }) {
  const nota = media.toLocaleString("es-ES", { maximumFractionDigits: 1 });
  return (
    <span className="flex items-center gap-2" role="img" aria-label={`${nota} de 5 estrellas según ${opiniones} opiniones`}>
      <span aria-hidden className="relative inline-block whitespace-nowrap text-lg leading-none text-tarjeta-borde">
        ★★★★★
        <span className="absolute inset-y-0 left-0 overflow-hidden text-ambar" style={{ width: `${(media / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      <span aria-hidden className="text-sm">
        <strong>{nota}</strong> <span className="text-texto-suave">({opiniones} opiniones)</span>
      </span>
    </span>
  );
}

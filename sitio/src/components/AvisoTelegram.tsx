import { TELEGRAM, TELEGRAM_FRASE, TELEGRAM_REGALO } from "@/lib/telegram";

/** Avión de papel, en el color del texto. */
export function IconoTelegram({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden>
      <path d="M21.9 4.1 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.1l-4.8-1.5c-1.1-.3-1.1-1.1.2-1.6l18.9-7.3c.9-.3 1.6.2 1.4 1.4z" />
    </svg>
  );
}

/** Botón azul al canal. `pos` = sitio de la web desde el que se pulsa (se cuenta en el panel). */
export function BotonTelegram({ pos, texto = "Unirme gratis", className = "" }: { pos: string; texto?: string; className?: string }) {
  return (
    <a
      href={TELEGRAM}
      target="_blank"
      rel="noopener"
      data-telegram={pos}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#1b6f99] px-5 py-2.5 text-base font-bold text-white hover:bg-[#155a7d] ${className}`}
    >
      <IconoTelegram />
      {texto}
    </a>
  );
}

/** Invitación al canal de Telegram, con su regalo. Mismo bloque en toda la web. */
export function AvisoTelegram({ pos, texto }: { pos: string; texto?: string }) {
  return (
    <aside
      aria-label="Canal de Telegram"
      className="flex w-full ancho-texto flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl border-2 border-[#229ED9] bg-superficie p-4 sm:p-5"
    >
      <div className="min-w-0 flex-1 basis-72">
        <p className="text-lg font-bold">{texto ?? TELEGRAM_FRASE}</p>
        <p className="mt-1 text-sm text-texto-suave">🎁 Al entrar tienes gratis {TELEGRAM_REGALO}.</p>
      </div>
      <BotonTelegram pos={pos} className="max-sm:w-full" />
    </aside>
  );
}

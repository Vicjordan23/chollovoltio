import Link from "@/components/Enlace";
import { Seccion } from "@/components/Seccion";

const HERRAMIENTAS = [
  { ruta: "/coches", icono: "🚗", titulo: "¿Cabe en tu plaza? ¿Y el equipaje?", texto: "Maletero, medidas y autonomía real de los 20 eléctricos más vendidos." },
  { ruta: "/calculadora-carga-coche-electrico", icono: "🔌", titulo: "¿Cuánto tarda y cuánto cuesta cargar?", texto: "Elige tu modelo y tu enchufe. También te dice qué cable necesitas." },
  { ruta: "/comparativas", icono: "⚖️", titulo: "Todo comparado", texto: "Los tipos de accesorio, con pros, contras y precio." },
];

/** Las herramientas gratis de la web, a la vista en la portada. */
export function HerramientasPortada() {
  return (
    <Seccion id="herramientas" icono="🧮" titulo="Antes de comprar" color="#4a4f57">
      <ul className="grid gap-3 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
        {HERRAMIENTAS.map((h) => (
          <li key={h.ruta}>
            <Link href={h.ruta} className="tarjeta-viva flex h-full items-start gap-3 rounded-2xl border border-tarjeta-borde bg-tarjeta p-4 hover:border-verde-boton">
              <span aria-hidden className="text-3xl">{h.icono}</span>
              <span className="flex flex-col gap-1">
                <span className="text-lg font-semibold">{h.titulo}</span>
                <span className="text-sm text-texto-suave">{h.texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

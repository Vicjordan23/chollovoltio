import { Seccion } from "@/components/Seccion";
import { TarjetaCompra } from "@/components/TarjetaCompra";
import { formatoFecha, TEXTO_REVISION } from "@/datos/chollos";
import { FECHA_OFERTAS, OFERTAS_HOY } from "@/lib/ofertas";
import { TELEGRAM } from "@/lib/telegram";

const CUANTOS = 54;

/** Los descuentos más altos de hoy, arriba de la portada. Si hoy no hay ninguno real, no se pinta nada. */
export function ChollosDelDia() {
  if (!OFERTAS_HOY.length) return null;
  return (
    <Seccion
      id="chollos-hoy"
      icono="⚡"
      titulo={`Chollos del ${formatoFecha(FECHA_OFERTAS).slice(0, 5)}`}
      color="#14478f"
      enlace={{ href: TELEGRAM, texto: "Recíbelos en Telegram →" }}
    >
      <ul className="rejilla-compra">
        {OFERTAS_HOY.slice(0, CUANTOS).map(({ oferta, chollo }, i) => (
          <TarjetaCompra key={chollo.id} chollo={chollo} oferta={oferta} prioridad={i < 2} />
        ))}
      </ul>
      <p className="text-xs text-texto-suave">
        Precios y descuentos de Amazon.es del {TEXTO_REVISION} (hora peninsular); pueden cambiar. <a href="#aviso-precios" className="underline">Detalles</a>. Solo entran rebajas de al menos un 10 % y 2 €. En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos.
      </p>
    </Seccion>
  );
}

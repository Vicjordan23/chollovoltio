import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { Legal } from "@/components/Legal";
import { CHOLLOS, TEXTO_REVISION } from "@/datos/chollos";
import { metaPagina } from "@/lib/seo";
import { TELEGRAM } from "@/lib/telegram";

export const metadata: Metadata = metaPagina({
  titulo: "Cómo elegimos los chollos",
  descripcion: "De dónde salen los precios de Chollo Voltio, cada cuánto se revisan y por qué solo llamamos chollo a una bajada real de al menos el 10 % y 2 €.",
  ruta: "/como-elegimos",
});

export default function ComoElegimos() {
  return (
    <Legal titulo="Cómo elegimos los chollos">
      <p>
        Chollo Voltio sigue {CHOLLOS.length.toLocaleString("es-ES")} accesorios para coches eléctricos que se venden en
        Amazon.es. Última revisión de precios: {TEXTO_REVISION}.
      </p>

      <h2>Qué es un chollo aquí</h2>
      <p>
        Solo marcamos como chollo un producto cuyo precio actual está <strong>al menos un 10 % y 2 € por debajo</strong> del
        precio anterior que muestra Amazon. Si la rebaja es menor, el producto sigue en el catálogo con su precio, pero sin
        la etiqueta de chollo. No inventamos precios tachados, cuentas atrás ni ofertas relámpago.
      </p>

      <h2>De dónde salen los precios</h2>
      <ul>
        <li>Cada día revisamos el precio de cada producto en Amazon.es.</li>
        <li>Las «bajadas de precio» comparan con el precio anterior o recomendado que muestra Amazon. No llevamos un historial de precios propio.</li>
        <li>El precio válido es siempre el que ves en Amazon al pagar: puede cambiar en cualquier momento.</li>
      </ul>

      <h2>Qué productos entran</h2>
      <ul>
        <li>Accesorios a medida de los eléctricos más vendidos en España (alfombrillas, bandejas, protectores de pantalla…).</li>
        <li>Accesorios universales para cualquier eléctrico: cables Tipo 2, balizas V16, infladores, cargadores USB-C, soportes.</li>
        <li>No entran productos sin fotos claras, sin precio o con compatibilidad dudosa.</li>
      </ul>

      <h2>Cómo ganamos dinero</h2>
      <p>
        Los enlaces a Amazon son de afiliado: si compras, Amazon nos paga una pequeña comisión y a ti te cuesta lo mismo.
        Eso no cambia qué productos salen ni en qué orden. No hay valoraciones ni opiniones inventadas.
      </p>

      <h2>Avisos de nuevos chollos</h2>
      <p>
        Publicamos los chollos del día en nuestro <a href={TELEGRAM} data-telegram="como-elegimos">canal de Telegram</a>. Si ves un precio que no cuadra,
        escríbenos al contacto del <Link href="/aviso-legal">aviso legal</Link>.
      </p>
    </Legal>
  );
}

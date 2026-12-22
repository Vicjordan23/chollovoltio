import type { Metadata } from "next";
import Link from "next/link";
import { Dato, Legal } from "@/components/Legal";
import { TITULAR } from "@/lib/titular";

export const metadata: Metadata = { title: "Política de privacidad", alternates: { canonical: "/privacidad" }, robots: { index: false, follow: true } };

export default function Privacidad() {
  const t = TITULAR;
  return (
    <Legal titulo="Política de privacidad">
      <p>
        Chollo Voltio se usa <strong>sin cuenta y sin dar ningún dato personal</strong>. No hay registro ni
        boletín por email. Solo tratamos tu email si pides una alerta de precio, como se explica abajo.
      </p>

      <h2>Responsable</h2>
      <p>
        <Dato valor={t.nombre} /> (NIF <Dato valor={t.nif} />), contacto:{" "}
        {t.email ? <a href={`mailto:${t.email}`}>{t.email}</a> : <Dato valor={null} />}.
      </p>

      <h2>Qué datos se tratan</h2>
      <ul>
        <li>
          <strong>Datos técnicos de la conexión</strong> (dirección IP, navegador, página pedida y hora). Los trata
          Cloudflare, que aloja la web, para servirla y protegerla de ataques. Base legal: interés legítimo en que la web
          funcione y sea segura (art. 6.1.f del RGPD).
        </li>
        <li>
          <strong>Recuento de visitas y de clics en «Ver en Amazon»</strong>: se anota la página o el producto, la hora y,
          al entrar, de qué web o enlace vienes, el país aproximado y si es móvil u ordenador. No se guarda la IP ni ningún
          identificador tuyo y no se usan cookies. Son recuentos sin datos personales y se conservan para las estadísticas
          de la web. Base legal: interés legítimo en saber qué contenido interesa (art. 6.1.f del RGPD).
        </li>
        <li>
          <strong>Fotos de producto</strong>: se cargan directamente desde los servidores de Amazon, que reciben tu IP al
          mostrarlas, como en cualquier imagen enlazada.
        </li>
        <li>
          <strong>Alertas «Avísame si baja»</strong>: si pides una, guardamos tu email (o el identificador de tu chat con
          nuestro bot, si eliges Telegram), el producto, el precio de ese momento y la fecha, solo para enviarte ese aviso.
          Base legal: tu consentimiento (art. 6.1.a del RGPD). Las gestiona Chollesla
          (chollesla.es), otra web del mismo responsable. La alerta se cierra al enviarte el aviso y se borra 90 días
          después, o al año si el precio no baja. Puedes borrarla antes con el enlace de cada correo o escribiendo /borrar
          al bot.
        </li>
        <li>
          <strong>Google Analytics</strong>, solo si aceptas las cookies: páginas vistas, de dónde vienes, tipo de
          dispositivo y ubicación aproximada, con un identificador de cookie. Lo trata Google Ireland Ltd. como encargado,
          con la IP anonimizada. Base legal: tu consentimiento (art. 6.1.a del RGPD), que puedes retirar en la{" "}
          <Link href="/cookies">política de cookies</Link>. Sin consentimiento, Google solo recibe avisos sin cookies ni
          identificadores.
        </li>
      </ul>
      <p>No hacemos perfiles ni publicidad personalizada. No vendemos ni cedemos datos.</p>

      <h2>Al salir a una tienda</h2>
      <p>
        Al pulsar «Ver en Amazon» pasas a la web de la tienda (Amazon.es). Desde
        ese momento se aplica su política de privacidad y de cookies; el enlace de afiliado les indica que vienes de
        Chollo Voltio.
      </p>

      <h2>Encargados y transferencias</h2>
      <ul>
        <li>
          Cloudflare, Inc. aloja la web y sus estadísticas. Es una empresa de EE. UU. adherida al Marco de Privacidad de Datos UE-EE. UU. y
          que ofrece cláusulas contractuales tipo de la Comisión Europea.
        </li>
        <li>Los correos de las alertas de precio se envían con un proveedor de envío de correo con contrato de encargo y garantías del RGPD, y los mensajes, a través de Telegram.</li>
        <li>Las estadísticas propias se guardan en la base de datos de Cloudflare (D1), dentro de la misma cuenta.</li>
        <li>
          Google Ireland Ltd. (Google Analytics), solo con tu consentimiento. Google LLC puede tratar datos en EE. UU.; está
          adherida al Marco de Privacidad de Datos UE-EE. UU.
        </li>
      </ul>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo al contacto de
        arriba. Si crees que no se han respetado, puedes reclamar ante la Agencia Española de Protección de Datos
        (aepd.es).
      </p>
      <p>
        Ver también: <Link href="/cookies">política de cookies</Link> y <Link href="/aviso-legal">aviso legal</Link>.
      </p>
    </Legal>
  );
}

import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { CambiarCookies } from "@/components/GoogleAnalytics";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = { title: "Política de cookies", alternates: { canonical: "/cookies" }, robots: { index: false, follow: true } };

export default function Cookies() {
  return (
    <Legal titulo="Política de cookies">
      <p>
        Chollo Voltio solo usa cookies de analítica (Google Analytics) <strong>si las aceptas</strong> en el aviso que
        aparece al entrar. No usamos cookies de publicidad. Si las rechazas, no se instala ninguna cookie de Google.
      </p>
      <h2>Cookies de Google Analytics (solo con tu permiso)</h2>
      <ul>
        <li>
          <strong>_ga</strong> y <strong>_ga_MRFKJSF4E8</strong>: las instala Google Ireland Ltd. para distinguir visitas y
          contar páginas vistas de forma estadística. Duran hasta 2 años.
        </li>
      </ul>
      <p>
        Mientras no aceptes, Google Analytics funciona en modo sin cookies (modo de consentimiento de Google): solo recibe
        avisos sin identificadores. Puedes cambiar tu elección cuando quieras:{" "}
        <CambiarCookies className="font-medium underline" />. También puedes borrar las cookies desde tu navegador.
      </p>
      <h2>Otros datos que no son cookies</h2>
      <p>
        La web lleva un recuento propio de páginas vistas y de pulsaciones en «Ver en Amazon». No usa cookies ni
        identificadores y no guarda tu dirección IP: solo la página o el producto, la hora y, al entrar, de qué web o enlace
        vienes, el país aproximado y si es móvil u ordenador.
      </p>
      <p>
        El navegador guarda en su almacenamiento local (localStorage) si prefieres el tema claro u oscuro y tu elección
        sobre las cookies. Se queda en tu dispositivo, no se envía a ningún sitio y puedes borrarlo cuando quieras.
      </p>
      <p>
        Para no repetir la invitación a nuestro canal de Telegram, tu navegador recuerda durante la visita que ya la has
        visto (sessionStorage) y, si pulsas «Unirme» o «Ya estoy dentro», que no hay que enseñártela más (localStorage). No
        se envía a ningún sitio. También contamos cuántas veces se pulsan los botones del canal, sin saber quién lo hace.
      </p>
      <p>
        Cloudflare, que aloja la web, puede usar cookies técnicas de seguridad (por ejemplo, para frenar bots) cuando
        detecta tráfico sospechoso. Son necesarias para el servicio y están exentas de consentimiento (art. 22.2 de la
        LSSI).
      </p>
      <p>
        Cuando pulsas «Ver en Amazon», Amazon puede instalar sus propias cookies, incluidas las del programa de afiliados.
        Las gestiona Amazon con su propia política.
      </p>
      <p>
        Si añadimos otras cookies, actualizaremos esta página y te pediremos permiso antes. Más información en la{" "}
        <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </Legal>
  );
}

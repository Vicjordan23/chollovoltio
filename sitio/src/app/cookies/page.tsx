import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/Legal";

export const metadata: Metadata = { title: "Política de cookies", alternates: { canonical: "/cookies" }, robots: { index: false, follow: true } };

export default function Cookies() {
  return (
    <Legal titulo="Política de cookies">
      <p>
        Chollo Voltio <strong>no instala cookies</strong> de analítica ni de publicidad, por eso no te mostramos ningún aviso
        para aceptarlas.
      </p>
      <p>
        La web lleva un recuento propio de páginas vistas y de pulsaciones en «Ver en Amazon». No usa cookies ni
        identificadores y no guarda tu dirección IP: solo la página o el producto, la hora y, al entrar, de qué web o enlace
        vienes, el país aproximado y si es móvil u ordenador.
      </p>
      <p>
        El navegador guarda en su almacenamiento local (localStorage) si prefieres el tema claro u oscuro. Se queda en tu
        dispositivo, no se envía a ningún sitio y puedes borrarlo cuando quieras.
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
        Si algún día añadimos cookies que no sean técnicas, actualizaremos esta página y te pediremos permiso antes. Más
        información en la <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </Legal>
  );
}

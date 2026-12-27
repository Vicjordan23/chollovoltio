import Link from "next/link";
import type { ComponentProps } from "react";

// Next pide por adelantado los datos de cada enlace que se ve en pantalla: entre 50 y 75 peticiones a Cloudflare por
// página vista (medido el 27/12/2026), y el plan gratis se corta a las 100.000 al día. Aquí solo se piden al pulsar.
export default function Enlace(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}

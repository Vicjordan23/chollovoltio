import { Seccion } from "@/components/Seccion";
import { TarjetaKit } from "@/components/TarjetaKit";
import { KITS } from "@/lib/kits";

/** Los primeros kits, a la vista en la portada. */
export function KitsPortada() {
  return (
    <Seccion id="kits" icono="🧺" titulo="Kits en un clic" color="#a34a00" enlace={{ href: "/kits", texto: "Ver todos →" }}>
      <ul className="grid gap-3 rejilla-ancha sm:grid-cols-2 lg:grid-cols-3">
        {KITS.slice(0, 3).map((k) => (
          <TarjetaKit key={k.kit.slug} k={k} />
        ))}
      </ul>
    </Seccion>
  );
}

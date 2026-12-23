import { KitCompra } from "@/components/KitCompra";
import { Seccion } from "@/components/Seccion";
import { SelloPrecio } from "@/components/SelloPrecio";
import type { KitListo } from "@/lib/kits";
import { COLORES } from "@/lib/secciones";

/** Kits, cada uno en su recuadro de color. En /kits salen todos; en las páginas /para/, los suyos con enlace al resto. */
export function KitsWeb({ kits, enlace = false }: { kits: KitListo[]; enlace?: boolean }) {
  return kits.map((k, i) => (
    <Seccion key={k.id} id={k.id} icono={k.icono} titulo={k.titulo} color={COLORES[(i + 1) % COLORES.length]!} enlace={enlace ? { href: "/kits", texto: "Todos los kits →" } : undefined}>
      <p className="max-w-3xl">{k.texto}</p>
      <KitCompra kit={k} />
      <SelloPrecio />
    </Seccion>
  ));
}

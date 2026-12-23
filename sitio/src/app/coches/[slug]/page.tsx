import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DueloCoches } from "@/components/DueloCoches";
import { descripcionFicha, FichaDelCoche } from "@/components/FichaDelCoche";
import { DUELO_POR_SLUG } from "@/lib/duelos";
import { FICHA_POR_ID, maleteroMayor, mayor } from "@/lib/fichas";
import { metaPagina } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...FICHA_POR_ID.keys(), ...DUELO_POR_SLUG.keys()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/coches/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const f = FICHA_POR_ID.get(slug);
  if (f) return metaPagina({ titulo: `${f.nombre}: maletero, medidas y autonomía real`, descripcion: descripcionFicha(f), ruta: `/coches/${slug}` });
  const d = DUELO_POR_SLUG.get(slug);
  if (!d) return {};
  const [x, y] = [FICHA_POR_ID.get(d.a)!, FICHA_POR_ID.get(d.b)!];
  return metaPagina({
    titulo: `${x.nombre} vs ${y.nombre}: diferencias`,
    descripcion: `${x.nombre} o ${y.nombre}: maletero (${maleteroMayor(x)} y ${maleteroMayor(y)} litros), autonomía real (${mayor(x).real} y ${mayor(y).real} km), medidas y carga, cara a cara.`,
    ruta: `/coches/${slug}`,
  });
}

export default async function PaginaCoche({ params }: PageProps<"/coches/[slug]">) {
  const { slug } = await params;
  const f = FICHA_POR_ID.get(slug);
  if (f) return <FichaDelCoche f={f} />;
  const d = DUELO_POR_SLUG.get(slug);
  if (!d) notFound();
  return <DueloCoches d={d} />;
}

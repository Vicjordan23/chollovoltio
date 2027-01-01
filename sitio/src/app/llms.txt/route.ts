import { MODELOS } from "@/core";
import { rutaCargador } from "@/lib/cargador";
import { PROBLEMAS, rutaProblemas } from "@/lib/problemas";
import { RECAMBIOS, rutaRecambios } from "@/lib/recambios";
import { FICHAS, FICHAS_TOP } from "@/lib/fichas";
import { GUIAS } from "@/lib/guias";
import { publicables } from "@/lib/ranking-motor";
import { RANKINGS } from "@/lib/rankings";
import { SECCIONES } from "@/lib/secciones";
import { SITIO } from "@/lib/sitio";
import { TELEGRAM } from "@/lib/telegram";

export const dynamic = "force-static";

/** Resumen para asistentes de IA (formato llms.txt). Google no lo usa; es opcional y solo describe lo que ya es público. */
export function GET() {
  const modelos = MODELOS.map((m) => `- [Accesorios ${m.nombre}](${SITIO}/modelo/${m.id}): accesorios a medida y universales para el ${m.nombre}.`).join("\n");
  const guias = GUIAS.map((g) => `- [${g.h1}](${SITIO}/guias/${g.slug}): ${g.resumen}`).join("\n");
  const mejores = publicables(RANKINGS).map((r) => `- [${r.h1}](${SITIO}/mejores/${r.slug}): ${r.resumen}`).join("\n");
  const cuerpo = `# Chollo Voltio

> Web gratuita en español con chollos en accesorios para coches eléctricos (Kia, BYD, Renault, Leapmotor y otros) que se venden en Amazon.es. Cada producto muestra su precio en Amazon, revisado cada día. Solo llamamos chollo a una bajada real de al menos el 10 % y 2 €.

## Páginas principales
- [Chollos de esta semana](${SITIO}/chollos-esta-semana): accesorios con más descuento, con precio revisado en los últimos 7 días.
- [Bajadas de precio](${SITIO}/bajadas-de-precio): productos rebajados en Amazon.es sobre el precio anterior o recomendado que muestra la tienda.
- [Comparativas](${SITIO}/comparativas): cables Tipo 2, balizas V16, alfombrillas, cargadores USB y más, comparados por tipo.
${SECCIONES.map((x) => `- [${x.h1}](${SITIO}/para/${x.slug}): ${x.descripcion}`).join("\n")}
- [Kits en un clic](${SITIO}/kits): listas de productos que se compran juntos, con un botón que los añade todos a la cesta de Amazon.
- [Fichas de coches](${SITIO}/coches): maletero, medidas, autonomía real, bomba de calor y V2L de ${FICHAS.length} eléctricos que se venden en España, sin contar Tesla, y comparativas entre ellos.
${FICHAS_TOP.map((f) => `- [Cargador y cable para ${f.nombre}](${SITIO}${rutaCargador(f.id)}): qué cargador de casa y qué cable Tipo 2 necesita, y kilómetros por noche.`).join("\n")}
${PROBLEMAS.map((p) => `- [${p.titulo}](${SITIO}${rutaProblemas(p.id)}): ${p.descripcion}`).join("\n")}
${RECAMBIOS.map((p) => `- [${p.titulo}](${SITIO}${rutaRecambios(p.id)}): ${p.descripcion}`).join("\n")}
- [Calculadora de carga](${SITIO}/calculadora-carga-coche-electrico): tiempo y coste de carga por modelo de coche, y qué cable necesita.
- [Guías](${SITIO}/guias): qué comprar primero, kit de emergencia, regalos y guías por modelo.
- [Los mejores](${SITIO}/mejores): artículos «Los mejores…» con los productos ordenados por lo que anuncia cada ficha y el precio de hoy.
- [Cómo elegimos](${SITIO}/como-elegimos): de dónde salen los precios y qué es un chollo aquí.
${modelos}

## Guías
${guias}

## Los mejores
${mejores}

## Notas
- Los precios se revisan a diario y pueden cambiar; Amazon.es es la fuente final.
- No hay valoraciones ni reseñas inventadas. Chollo Voltio no es una web oficial de ninguna marca de coches.
- Canal de Telegram: ${TELEGRAM}
`;
  return new Response(cuerpo, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

import type { MetadataRoute } from "next";
import { CATEGORIAS } from "@/core";
import { CHOLLOS, chollosDeCategoria, chollosSoloDeModelo, ULTIMA_REVISION } from "@/datos/chollos";
import { RETIRADOS } from "@/datos/retirados";
import { fichaIndexable } from "@/datos/textos";
import { A_MEDIDA, HUBS } from "@/lib/contenido";
import { DUELOS, slugDuelo } from "@/lib/duelos";
import { rutaCargador } from "@/lib/cargador";
import { FICHAS, FICHAS_TOP } from "@/lib/fichas";
import { COMPARATIVAS } from "@/lib/comparativas";
import { GUIAS } from "@/lib/guias";
import { PROBLEMAS, rutaProblemas } from "@/lib/problemas";
import { RECAMBIOS, rutaRecambios } from "@/lib/recambios";
import { publicables } from "@/lib/ranking-motor";
import { RANKINGS } from "@/lib/rankings";
import { KITS } from "@/lib/kits";
import { SECCIONES } from "@/lib/secciones";
import { SITIO } from "@/lib/sitio";

/** Mismo mínimo que `app/modelo/[modelo]/[categoria]`: solo se listan las páginas que existen. */
const MINIMO_MODELO_CATEGORIA = 3;

/** Solo URL indexables y con 200: lo que está en `noindex` o da 404 no entra. `lastModified` = fecha real de los datos. */
export default function sitemap(): MetadataRoute.Sitemap {
  const revision = ULTIMA_REVISION;
  const hubs = Object.values(HUBS);
  return [
    { url: `${SITIO}/`, lastModified: revision, changeFrequency: "daily", priority: 1 },
    { url: `${SITIO}/chollos-esta-semana`, lastModified: revision, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITIO}/bajadas-de-precio`, lastModified: revision, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITIO}/comparativas`, lastModified: revision, changeFrequency: "daily", priority: 0.9 },
    ...COMPARATIVAS.map((c) => ({ url: `${SITIO}/comparativas/${c.id}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.9 })),
    ...SECCIONES.map((s) => ({ url: `${SITIO}/para/${s.slug}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITIO}/kits`, lastModified: revision, changeFrequency: "daily", priority: 0.8 },
    ...KITS.map(({ kit }) => ({ url: `${SITIO}/kits/${kit.slug}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITIO}/coches`, changeFrequency: "monthly", priority: 0.9 },
    ...PROBLEMAS.map((p) => ({ url: `${SITIO}${rutaProblemas(p.id)}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...RECAMBIOS.map((r) => ({ url: `${SITIO}${rutaRecambios(r.id)}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...[...FICHAS.map((f) => f.id), ...DUELOS.map(slugDuelo)].map((s) => ({ url: `${SITIO}/coches/${s}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...FICHAS_TOP.map((f) => ({ url: `${SITIO}${rutaCargador(f.id)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITIO}/calculadora-carga-coche-electrico`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITIO}/guias`, lastModified: revision, changeFrequency: "weekly", priority: 0.8 },
    ...GUIAS.map((g) => ({ url: `${SITIO}/guias/${g.slug}`, lastModified: revision, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITIO}/mejores`, lastModified: revision, changeFrequency: "daily", priority: 0.8 },
    ...publicables(RANKINGS).map((r) => ({ url: `${SITIO}/mejores/${r.slug}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.8 })),
    ...hubs.map((h) => ({ url: `${SITIO}/modelo/${h.modelo}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.9 })),
    ...hubs.flatMap((h) =>
      A_MEDIDA.filter((c) => chollosSoloDeModelo(h.modelo).filter((x) => x.categoria === c).length >= MINIMO_MODELO_CATEGORIA).map((c) => ({
        url: `${SITIO}/modelo/${h.modelo}/${c}`,
        lastModified: revision,
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
    ),
    ...CATEGORIAS.filter((c) => chollosDeCategoria(c.id).length > 0).map((c) => ({ url: `${SITIO}/categoria/${c.id}`, lastModified: revision, changeFrequency: "daily" as const, priority: 0.7 })),
    { url: `${SITIO}/como-elegimos`, changeFrequency: "monthly" as const, priority: 0.5 },
    ...CHOLLOS.filter(fichaIndexable).map((c) => ({ url: `${SITIO}/chollo/${c.slug}`, lastModified: c.fecha, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...RETIRADOS.filter((r) => r.conservar).map((r) => ({ url: `${SITIO}/chollo/${r.slug}`, lastModified: r.visto, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}

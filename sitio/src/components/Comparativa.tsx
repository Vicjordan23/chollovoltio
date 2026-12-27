import { BotonCesta } from "@/components/BotonCesta";
import Link from "@/components/Enlace";
import { formatoEuros } from "@/core";
import { SelloPrecio } from "@/components/SelloPrecio";
import { cholloPorSlug, finalDe } from "@/datos/chollos";
import type { Guia } from "@/lib/guias";
import { urlCestaAmazon } from "@/lib/amazon";

/** Tabla de productos concretos: precio del catálogo, características y paso a la ficha (donde está el botón de la tienda). */
export function Comparativa({ datos }: { datos: NonNullable<Guia["comparativa"]> }) {
  const columnas = datos.slugs.flatMap((slug, i) => {
    const c = cholloPorSlug(slug);
    return c ? [{ c, i, nombre: datos.nombres[i] ?? c.titulo }] : [];
  });
  if (columnas.length === 0) return null;
  const boton = "inline-block rounded-lg bg-verde-boton px-3 py-2 text-sm font-semibold text-white hover:opacity-90";
  return (
    <section className="flex ancho-texto flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {columnas.map(({ c, nombre }) => (
          <li key={c.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-tarjeta-borde bg-tarjeta p-4">
            <span className="font-semibold">{nombre}</span>
            <span className="flex items-center gap-3">
              <strong className="text-lg">{formatoEuros(finalDe(c))}</strong>
              <Link href={`/chollo/${c.slug}`} className={boton}>
                Ver precio y comprar
              </Link>
              <BotonCesta compra={c.tienda === "amazon" ? `https://www.amazon.es/dp/${c.id}` : null} slug={c.slug} titulo={c.titulo} />
            </span>
          </li>
        ))}
      </ul>
      <SelloPrecio />
      {datos.suma && columnas.length === datos.slugs.length && (
        <p className="text-lg">
          Total: <strong>{formatoEuros(columnas.reduce((t, x) => t + finalDe(x.c), 0))}</strong>
        </p>
      )}
      {columnas.length > 1 && columnas.every((x) => x.c.tienda === "amazon") && (
        <a
          href={urlCestaAmazon(columnas.map((x) => x.c.id))}
          rel="sponsored nofollow noopener"
          target="_blank"
          data-ir-slug={columnas[0]!.c.slug}
          data-ir-titulo="Cesta de Amazon (varios)"
          data-ir-tienda="amazon"
          data-ir-tipo="cesta"
          className="w-fit rounded-full bg-[#ff9900] px-5 py-2.5 font-bold text-black hover:opacity-90"
        >
          Añadir los {columnas.length} a la cesta de Amazon
        </a>
      )}
      {datos.filas.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <td />
                {columnas.map(({ c, nombre }) => (
                  <th key={c.slug} scope="col" className="border-b border-tarjeta-borde p-2 text-left">
                    {nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {datos.filas.map(([etiqueta, ...valores]) => (
                <tr key={etiqueta}>
                  <th scope="row" className="border-b border-tarjeta-borde p-2 text-left align-top">
                    {etiqueta}
                  </th>
                  {columnas.map(({ c, i }) => (
                    <td key={c.slug} className="border-b border-tarjeta-borde p-2 align-top text-texto-suave">
                      {valores[i]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

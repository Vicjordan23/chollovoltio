import { TIENDAS, urlFoto } from "@/core";
import { CHOLLOS, finalDe } from "@/datos/chollos";

export const dynamic = "force-static";

/** Índice del buscador instantáneo: [slug, título, modelos + categoría, precio final, foto, tienda]. Se genera en el build. */
export function GET() {
  // Fotos de Amazon: solo el identificador (el navegador pide la miniatura de 160 px); el resto, la URL entera.
  const foto = (u: string) => u.match(/^https:\/\/m\.media-amazon\.com\/images\/I\/([^.]+)\./)?.[1] ?? u;
  const filas = CHOLLOS.map((c) => [c.slug, c.titulo, `${c.modelos} ${c.categoria}`, finalDe(c), foto(urlFoto(c.foto) ?? ""), TIENDAS[c.tienda].nombre.replace(/\.es$/, "")]);
  return new Response(JSON.stringify(filas), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex" },
  });
}

import { fotoConAncho, formatoEuros, TIENDAS } from "@/core";
import { finalDe, type CholloOficial } from "@/datos/chollos";

export const popular = (c: CholloOficial) => ({ slug: c.slug, titulo: c.titulo, foto: fotoConAncho(c.foto, 360), precio: formatoEuros(finalDe(c)), tienda: TIENDAS[c.tienda].nombre });

// Artículos automáticos de chollovoltio.es (17/12/2026, Vic: «más artículos al día, los que sean necesarios, máximo 5,
// en todas las webs»). Funciones puras: se prueban en articulos-auto.test.mjs. Mismo sistema que Chollesla
// (teslachollos/scripts/lib/articulos-auto.mjs), adaptado: aquí se compara por categoría + coche (o universal).

const NUMERO = /\d+(?:[.,]\d+)?/g;
const PROHIBIDO = [
  [/€|\beuros?\b/i, "no pongas precios (los pinta la página con el catálogo)"],
  [/(?<!no (?:l[oa]s? )?)\b(hemos probado|hemos usado|probamos|nuestra prueba|en nuestras pruebas)\b/i, "no hemos probado nada"],
  [/\/\s*10\b|\bestrellas\b|\bpuntuaci[oó]n\b|\bnota de\b/i, "sin puntuaciones"],
  [/\b(el mejor del mercado|imprescindible absoluto|garantizad[oa])\b/i, "sin superlativos que no salen de la ficha"],
  [/https?:\/\//i, "sin enlaces en el texto"],
];

/** Clave estable de una propuesta (para no volver a intentar las descartadas). */
export const clavePropuesta = (slugs) => [...slugs].sort().join("|");

/** Listas `slugs` de las comparativas ya escritas, sacadas del texto de las guías (los .ts y guias-auto.json). */
export function comparativasEscritas(texto) {
  return [...texto.matchAll(/"?slugs"?\s*:\s*\[([^\]]*)\]/g)].map((m) => [...m[1].matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1]));
}

/** Mismo producto en otro color o tamaño (títulos casi iguales). */
export function clon(a, b) {
  const palabras = (p) => new Set(p.titulo.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2));
  const x = palabras(a), y = palabras(b);
  const comunes = [...x].filter((w) => y.has(w)).length;
  return comunes / (x.size + y.size - comunes || 1) >= 0.6;
}

const marca = (p) => p.titulo.toLowerCase().split(/\s+/)[0];

/** Piezas que parecen del mismo tipo pero no hacen lo mismo. */
const OPUESTOS = [[/delanter/i, /traser/i], [/\bsuelo\b|interior/i, /maletero/i]];
const opuestos = (lista) => OPUESTOS.some(([a, b]) => lista.some((p) => a.test(p.titulo)) && lista.some((p) => b.test(p.titulo)));

/** Los `n` productos de precio más parecido. */
export function precioParecido(lista, n = 3) {
  const orden = [...lista].sort((a, b) => (a.precioTienda ?? 0) - (b.precioTienda ?? 0));
  if (orden.length <= n) return orden;
  let mejor = 0;
  const salto = (i) => (orden[i + n - 1].precioTienda || 1) / (orden[i].precioTienda || 1);
  for (let i = 1; i + n <= orden.length; i++) if (salto(i) < salto(mejor)) mejor = i;
  return orden.slice(mejor, mejor + n);
}

/**
 * Temas que faltan, con el catálogo. Comparativas: una por categoría + coche (o universal) que ninguna comparativa escrita
 * cubre, sin variantes del mismo producto ni piezas opuestas. Análisis: productos que no salen en ninguna guía.
 */
export function propuestasPropias(catalogo, texto) {
  const escritas = comparativasEscritas(texto);
  const usados = [];
  const grupos = new Map();
  for (const p of catalogo) {
    if (!p.categoria || p.categoria === "otros" || (p.puntos?.length ?? 0) < 3) continue;
    const k = `${p.categoria}|${p.modelos ?? ""}`;
    grupos.set(k, [...(grupos.get(k) ?? []), p]);
  }
  const comparativas = [];
  // 19/12/2026 (vic: cada coche debe tener bastantes accesorios y artículos): primero los coches con menos artículos
  // escritos; lo universal (sin coche) va detrás de todos
  const escritosDe = (k) => {
    const coche = k.split("|")[1];
    return coche ? texto.split(coche).length - 1 : Number.MAX_SAFE_INTEGER;
  };
  for (const [k, lista] of [...grupos].sort((a, b) => escritosDe(a[0]) - escritosDe(b[0]) || b[1].length - a[1].length)) {
    const distintos = lista.filter((p, i) => !lista.slice(0, i).some((q) => clon(p, q)));
    if (distintos.length < 2) continue;
    const slugsGrupo = new Set(distintos.map((p) => p.slug));
    if ([...escritas, ...usados].some((s) => s.filter((x) => slugsGrupo.has(x)).length >= 2)) continue;
    let elegidos = precioParecido(distintos, 3);
    if (opuestos(elegidos)) elegidos = elegidos.slice(0, 2);
    if (opuestos(elegidos)) continue;
    usados.push(elegidos.map((p) => p.slug));
    comparativas.push({ que: "Comparativa", nombre: `${k}: ${elegidos.map((p) => p.titulo).join(" · ")}`, slugs: elegidos.map((p) => p.slug) });
  }
  const analisis = catalogo
    .filter((p) => (p.puntos?.length ?? 0) >= 4 && !texto.includes(`"${p.slug}"`) && !texto.includes(`/chollo/${p.slug}`))
    .sort((a, b) => (b.precioTienda ?? 0) - (a.precioTienda ?? 0))
    // un análisis por producto (no uno por color) y por marca + categoría + coche (3W tiene 3 juegos casi iguales del EV3)
    .filter((p, i, l) => !l.slice(0, i).some((q) => clon(p, q) || (marca(p) === marca(q) && p.categoria === q.categoria && p.modelos === q.modelos)))
    .map((p) => ({ que: "Análisis", nombre: p.titulo, slugs: [p.slug] }));
  return [...comparativas, ...analisis];
}

/** Texto de un producto con todo lo que se sabe de su ficha (lo único que el redactor puede usar). */
export function fichaTexto(p) {
  return [
    `slug: ${p.slug}`,
    `título en la tienda: ${p.tituloCompleto || p.titulo}`,
    `título corto: ${p.titulo}`,
    `descripción: ${p.descripcion}`,
    `coche compatible: ${p.modelos || "universal (cualquier coche)"}`,
    "características que declara el vendedor:",
    ...(p.puntos ?? []).map((x) => `- ${x}`),
  ].join("\n");
}

function textos(guia) {
  return [guia.titulo, guia.h1, guia.descripcion, guia.resumen, ...guia.intro, ...guia.nombres, ...guia.filas.flat(), ...guia.comoElegir,
    guia.tituloLista ?? "", ...guia.preguntas.flatMap((q) => [q.pregunta, q.respuesta])];
}

/** Lista de problemas (vacía si la guía se puede publicar). */
export function validarGuia(guia, { productos, fuente, slugsUsados, extraNumeros = [] }) {
  const errores = [];
  const slugs = productos.map((p) => p.slug);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(guia.slug) || guia.slug.length > 90) errores.push(`slug no válido: ${guia.slug}`);
  if (slugsUsados.has(guia.slug)) errores.push(`ya hay una guía con el slug ${guia.slug}`);
  if (guia.slugs.some((s) => !slugs.includes(s))) errores.push("slugs fuera de la propuesta");
  if (new Set(guia.slugs).size !== guia.slugs.length) errores.push("slugs repetidos");
  if (guia.slugs.length < Math.min(2, slugs.length)) errores.push("una comparativa necesita al menos 2 productos");
  if (guia.nombres.length !== guia.slugs.length) errores.push("hace falta un nombre por producto");
  if (guia.filas.length < 3 || guia.filas.length > 8) errores.push("la tabla debe tener de 3 a 8 filas");
  for (const f of guia.filas) if (f.length !== guia.slugs.length + 1) errores.push(`fila con columnas de más o de menos: ${f[0]}`);
  if (guia.titulo.length > 75) errores.push("título de más de 75 caracteres");
  if (guia.descripcion.length < 80 || guia.descripcion.length > 170) errores.push("descripción fuera de 80-170 caracteres");
  if (guia.intro.length < 1 || guia.intro.length > 3) errores.push("intro de 1 a 3 párrafos");
  if (guia.comoElegir.length < 3) errores.push("al menos 3 consejos en comoElegir");
  if (guia.preguntas.length < 1 || guia.preguntas.length > 4) errores.push("de 1 a 4 preguntas");
  const conocidos = new Set([...(fuente.match(NUMERO) ?? []), ...extraNumeros]);
  for (const t of textos(guia)) {
    for (const [re, motivo] of PROHIBIDO) if (re.test(t)) errores.push(`${motivo}: «${t.slice(0, 80)}»`);
    for (const n of t.match(NUMERO) ?? []) if (!conocidos.has(n)) errores.push(`el número ${n} no sale de las fichas: «${t.slice(0, 80)}»`);
  }
  return [...new Set(errores)];
}

/** Guía lista para `guias-auto.json` (mismo formato que `Guia` de src/lib/guias.ts). */
export function construirGuia(guia, { productos, nombreCategoria, fecha, tema = null }) {
  const categoria = productos[0].categoria;
  const dia = new Date(`${fecha}T12:00:00Z`).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return {
    slug: guia.slug,
    titulo: guia.titulo,
    h1: guia.h1,
    descripcion: guia.descripcion,
    resumen: guia.resumen,
    intro: guia.intro,
    aviso: `No hemos probado ${guia.slugs.length > 1 ? "estos productos" : "este producto"}: las características son las que declara cada vendedor en su ficha (consultada el ${dia}). El precio es el último revisado en nuestro catálogo.`,
    comparativa: { slugs: guia.slugs, nombres: guia.nombres, filas: guia.filas },
    ...(guia.tituloLista ? { tituloLista: guia.tituloLista } : {}),
    comoElegir: guia.comoElegir,
    bloques: [
      tema
        ? { titulo: `Más ${nombreCategoria(categoria).toLowerCase()} para ${tema.coche.nombre}`, version: tema.coche.id, categoria }
        : { titulo: `Más ${nombreCategoria(categoria).toLowerCase()}`, categoria },
    ],
    preguntas: guia.preguntas,
    ...(tema ? { version: tema.coche.id, busqueda: tema.busqueda } : {}),
    publicar: fecha,
  };
}

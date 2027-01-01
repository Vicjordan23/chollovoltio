import type { IdCategoria, IdModelo, IdTienda, PreguntaFrecuente } from "@/core";
import type { IdOrden } from "@/datos/chollos";
import { yaPublicado } from "./calendario";
import { GUIAS_TEMPORADA } from "./guias-temporada";
import { GUIAS_NUEVAS } from "./guias-nuevas";
import { GUIAS_DEMANDA } from "./guias-demanda";
import guiasAuto from "@/datos/guias-auto.json";

/**
 * Guías de compra (páginas editoriales). El texto son consejos generales verdaderos para cualquier unidad;
 * los números (productos, precios, fechas) y los productos de cada bloque se calculan en la página con el catálogo real.
 * Sin puntuaciones ni opiniones inventadas: son selecciones con precio, no rankings probados.
 */

export interface BloqueGuia {
  titulo: string;
  /** Texto breve bajo el título (consejo de compra de la categoría, por ejemplo). */
  texto?: string;
  /** Solo productos compatibles con este modelo (incluye los universales). */
  version?: IdModelo;
  categoria?: IdCategoria;
  /** Precio final máximo en euros. */
  maxEuros?: number;
  orden?: IdOrden;
  /** Expresión regular (sin barras, insensible a mayúsculas) que debe cumplir el título del producto. */
  buscar?: string;
  /** Solo productos de esta tienda. */
  tienda?: IdTienda;
}

export interface Guia {
  slug: string;
  /** Título de la página (SEO). */
  titulo: string;
  h1: string;
  descripcion: string;
  /** Frase para la tarjeta del índice de guías. */
  resumen: string;
  intro: string[];
  comoElegir: string[];
  bloques: BloqueGuia[];
  /** Productos concretos comparados o analizados; cada fila es [etiqueta, valor por producto]. */
  comparativa?: { slugs: string[]; nombres: string[]; filas: string[][]; suma?: boolean };
  preguntas: PreguntaFrecuente[];
  /** Modelo al que se refiere la guía, para enlazar a su página. */
  version?: IdModelo;
  /** Título de la lista de `comoElegir` si no es una guía de compra. */
  tituloLista?: string;
  /** Aviso destacado bajo la introducción. */
  aviso?: string;
  /** Enlaces a las fuentes oficiales consultadas. */
  fuentes?: { texto: string; url: string }[];
  /** Otra guía que se enlaza destacada bajo la introducción. */
  destacada?: { slug: string; texto: string };
  /** Día de publicación (AAAA-MM-DD, hora de Madrid). Antes no existe. Ver calendario.ts. */
  publicar?: string;
  /** Rutas internas (/guias/…, /mejores/…) que se enlazan en «Sigue leyendo». Las que aún no existen se omiten. */
  lecturas?: string[];
}

const PREGUNTA_AFILIADO: PreguntaFrecuente = {
  pregunta: "¿Los enlaces son de afiliado?",
  respuesta:
    "Sí. Si compras desde uno de nuestros enlaces, Amazon nos paga una pequeña comisión y a ti no te cuesta nada más. Es lo que mantiene la web gratuita. Los productos se eligen por el catálogo y el precio, no por la comisión.",
};

/** Guía de un modelo concreto: mismo esquema para todos, con los bloques filtrados por su compatibilidad. */
function guiaModelo(id: IdModelo, nombre: string, extra: { intro: string; desde: string; consejo: string }): Guia {
  return {
    slug: `accesorios-${id}`,
    titulo: `Accesorios para ${nombre}: guía de compra con precios`,
    h1: `Qué accesorios comprar para tu ${nombre}`,
    descripcion: `Accesorios para el ${nombre}: alfombrillas a medida, maletero, consola, pantalla y carga, con su precio en Amazon.es y qué comprobar antes de comprar.`,
    resumen: `Por dónde empezar con el ${nombre}: lo que va a medida primero y después lo universal.`,
    version: id,
    intro: [
      extra.intro,
      `Esta guía ordena los accesorios por prioridad: primero lo que va a medida del ${nombre} y protege el coche (alfombrillas, maletero, pantalla), después lo que organiza el día a día y al final lo universal que sirve en cualquier eléctrico, como el cable Tipo 2 o la baliza V16. Es una opinión de compra, no un ranking de calidad.`,
    ],
    comoElegir: [
      `Comprueba que la ficha nombre el ${nombre} y los años de tu coche (${extra.desde}).`,
      extra.consejo,
      "Alfombrillas, bandejas y protectores de pantalla van a medida: compara qué piezas incluye cada juego y no solo el precio.",
      "En cables de carga, el conector en Europa es Tipo 2. Mira la potencia que admite tu coche en alterna antes de pagar más por un cable de 22 kW.",
      "Fíjate en la fecha de revisión del precio de cada ficha: los precios de Amazon cambian a menudo.",
    ],
    bloques: [
      { titulo: `Alfombrillas para ${nombre}`, version: id, categoria: "alfombrillas" },
      { titulo: `Maletero del ${nombre}`, version: id, categoria: "maletero" },
      { titulo: `Consola y organización`, version: id, categoria: "consola" },
      { titulo: `Protectores de pantalla`, version: id, categoria: "pantalla" },
      { titulo: "Cable Tipo 2 para cargar fuera de casa", categoria: "carga" },
      { titulo: "Seguridad: baliza V16 e inflador", buscar: "v16|baliza|inflador" },
    ],
    preguntas: [
      {
        pregunta: `¿Qué compro primero para el ${nombre}?`,
        respuesta: "Unas alfombrillas a medida y la baliza V16 conectada si aún no la tienes. Después, una bandeja de maletero y, si cargas fuera de casa, un cable Tipo 2.",
      },
      {
        pregunta: "¿Valen los accesorios de otros modelos de la misma marca?",
        respuesta: "Lo universal sí (cables, infladores, soportes). Lo que va a medida, como alfombrillas, bandejas y protectores de pantalla, es específico de cada modelo y a veces de cada año.",
      },
      PREGUNTA_AFILIADO,
    ],
  };
}

const GUIAS_DE_SIEMPRE: Guia[] = [
  {
    slug: "regalos-para-coche-electrico",
    titulo: "Regalos para quien tiene un coche eléctrico: ideas con precio",
    h1: "Qué regalar a alguien que tiene un coche eléctrico",
    descripcion: "Ideas de regalo para dueños de un coche eléctrico: inflador, baliza V16, cargador USB-C, soporte de móvil, aspirador y más, con su precio en Amazon.es.",
    resumen: "Ideas de regalo para un eléctrico, desde menos de 20 €, y qué preguntar antes de comprar.",
    intro: [
      "Acertar con un regalo para alguien que tiene un coche eléctrico es más fácil si empiezas por lo que no depende del modelo: un inflador, una baliza V16, un cargador de mechero o un aspirador valen para cualquier coche.",
      "Lo que va a medida (alfombrillas, bandejas de maletero, protectores de pantalla) pide saber el modelo y el año exactos. Si no los sabes, mejor elegir algo universal. Antes de pedirlo, mira en Amazon el plazo de entrega y las condiciones de devolución.",
    ],
    comoElegir: [
      "Si puedes, averigua el modelo y el año del coche: con eso se abren las alfombrillas y los organizadores a medida.",
      "Si no puedes saberlo, elige algo universal: inflador, baliza V16, cargador USB-C, soporte de móvil o aspirador.",
      "La baliza V16 conectada es obligatoria en España desde 2026: si aún no la tiene, es un regalo práctico de verdad.",
      "Compra con margen y guarda el ticket regalo por si ya lo tenía.",
    ],
    bloques: [
      { titulo: "Detalles por menos de 20 €", maxEuros: 20, orden: "descuento" },
      { titulo: "Regalos útiles para el día a día", buscar: "inflador|aspirador|soporte|cargador", maxEuros: 60 },
      { titulo: "Seguridad: baliza V16", categoria: "emergencia" },
      { titulo: "Para el que viaja: organizar el maletero", categoria: "maletero", buscar: "organizador|plegable|bolsa" },
    ],
    preguntas: [
      { pregunta: "¿Qué regalo vale para cualquier coche eléctrico?", respuesta: "Los que no van a medida: inflador de neumáticos, baliza V16 conectada, cargador USB-C de mechero, soporte de móvil o aspirador de mano." },
      { pregunta: "¿Y si no sé el modelo del coche?", respuesta: "No arriesgues con alfombrillas ni bandejas: van cortadas para cada modelo. Elige algo universal." },
      PREGUNTA_AFILIADO,
    ],
  },
  {
    slug: "primeros-accesorios-coche-electrico",
    titulo: "Primeros accesorios para tu coche eléctrico: qué comprar y en qué orden",
    h1: "Acabo de comprar un coche eléctrico: qué accesorios comprar primero",
    descripcion: "Los primeros accesorios para un coche eléctrico nuevo, por orden de prioridad: alfombrillas, baliza V16, cable Tipo 2, maletero y soporte de móvil, con precios.",
    resumen: "Lo imprescindible para estrenar un eléctrico, en orden de prioridad y con precios actualizados.",
    intro: [
      "Un coche eléctrico nuevo suele venir con lo justo: a veces sin alfombrillas de goma, sin cable para postes públicos y sin rueda de repuesto. Esta guía ordena lo que conviene comprar primero.",
      "Nuestro orden: alfombrillas a medida, baliza V16 conectada, cable Tipo 2 si vas a cargar fuera de casa, algo para ordenar el maletero y, al final, comodidades como el soporte de móvil o el cargador USB-C.",
    ],
    comoElegir: [
      "Pregunta en el concesionario qué incluye tu coche: algunos traen cable Tipo 2 o alfombrillas, y no tiene sentido duplicarlos.",
      "Lo que va a medida (alfombrillas, bandejas, protectores de pantalla) tiene que nombrar tu modelo y tus años.",
      "La baliza V16 conectada sustituye a los triángulos en España desde 2026.",
      "En un cable o cargador, la potencia máxima la marca tu coche: no pagues por más de la que admite.",
    ],
    bloques: [
      { titulo: "1. Alfombrillas a medida", categoria: "alfombrillas" },
      { titulo: "2. Baliza V16 conectada", categoria: "emergencia" },
      { titulo: "3. Cable Tipo 2 o cargador portátil", categoria: "carga" },
      { titulo: "4. Orden en el maletero", categoria: "maletero" },
      { titulo: "5. Soporte de móvil", categoria: "soportes" },
    ],
    preguntas: [
      { pregunta: "¿Necesito un wallbox en casa?", respuesta: "No es imprescindible. Si haces pocos kilómetros, un cargador portátil en un enchufe revisado puede bastar. Si cargas a diario, un punto de recarga instalado por un electricista es más rápido y seguro." },
      { pregunta: "¿Llevan rueda de repuesto los eléctricos?", respuesta: "Muchos no: traen un kit antipinchazos. Un inflador portátil es un buen complemento." },
      PREGUNTA_AFILIADO,
    ],
  },
  {
    slug: "cable-tipo-2-cual-comprar",
    titulo: "Cable Tipo 2: cuál comprar para cargar tu coche eléctrico",
    h1: "Cable Tipo 2 para coche eléctrico: cuál comprar",
    descripcion: "Qué cable Tipo 2 o cargador portátil comprar: monofásico o trifásico, 16 o 32 A, longitud y precio. Guía sencilla para cualquier eléctrico.",
    resumen: "Monofásico o trifásico, 16 o 32 A y qué longitud: el cable que necesitas según tu coche.",
    intro: [
      "Todos los eléctricos vendidos en Europa cargan en alterna con el conector Tipo 2. Por eso un cable Tipo 2 a Tipo 2 sirve para cualquier marca: lo que cambia es la potencia a la que cargarás.",
      "La regla es sencilla: la potencia real será la menor entre la del poste, la del cable y la del cargador de a bordo de tu coche. Si tu coche admite 11 kW en alterna, un cable trifásico de 16 A ya lo aprovecha.",
    ],
    comoElegir: [
      "Monofásico 32 A (7,4 kW) o trifásico 16 A (11 kW) cubren la mayoría de compactos. El trifásico de 32 A (22 kW) solo compensa si tu coche lo admite.",
      "Longitud: 5 m suele bastar en postes; 7 u 8 m si aparcas lejos del poste o en garajes estrechos.",
      "Un cargador portátil (con enchufe de casa) es otro producto: carga más despacio y sirve de plan B.",
      "Busca bolsa de transporte y que el vendedor declare la certificación CE.",
    ],
    bloques: [
      { titulo: "Cables y cargadores Tipo 2", categoria: "carga", buscar: "^(?!.*(bolsa|v2l|soporte)).*(cable|cargador|wallbox)", orden: "barato" },
      { titulo: "Para llevarlo ordenado en el maletero", categoria: "maletero", buscar: "organizador|bolsa" },
    ],
    preguntas: [
      { pregunta: "¿Qué potencia admite mi coche en alterna?", respuesta: "Viene en la ficha técnica como potencia de carga en corriente alterna (AC). Muchos compactos admiten 7 u 11 kW." },
      { pregunta: "¿El cable sirve para cargadores rápidos?", respuesta: "No. Los cargadores rápidos de continua (CCS) ya llevan su propio cable sujeto al poste." },
      PREGUNTA_AFILIADO,
    ],
  },
  {
    slug: "kit-emergencia-coche-electrico",
    titulo: "Kit de emergencia para coche eléctrico: baliza V16, inflador y cámara",
    h1: "Kit de emergencia para tu coche eléctrico",
    descripcion: "Qué llevar en el coche para una avería o un pinchazo: baliza V16 conectada, inflador portátil y dashcam, con sus precios en Amazon.es.",
    resumen: "Baliza V16, inflador y cámara: lo que conviene llevar siempre en el coche.",
    intro: [
      "Un eléctrico no se queda sin aceite ni sin correa, pero sí puede pinchar o tener un golpe. Y muchos no llevan rueda de repuesto. Por eso conviene llevar un pequeño kit.",
      "Lo básico: la baliza V16 conectada (obligatoria en España desde 2026), un inflador portátil para salir del paso con un pinchazo lento, el chaleco reflectante y, si quieres tener pruebas en caso de golpe, una dashcam.",
    ],
    comoElegir: [
      "La V16 tiene que ser conectada y homologada: las que solo dan luz ya no sustituyen a los triángulos.",
      "Un inflador con batería es más cómodo; uno de mechero no se queda sin carga.",
      "Lleva el kit en el maletero o el frunk, siempre en el mismo sitio, para encontrarlo rápido.",
    ],
    bloques: [
      { titulo: "Balizas V16 conectadas", categoria: "emergencia" },
      { titulo: "Infladores portátiles", categoria: "infladores" },
      { titulo: "Cámaras para coche", categoria: "camaras" },
    ],
    preguntas: [
      { pregunta: "¿Sigo teniendo que llevar triángulos?", respuesta: "Desde el 1 de enero de 2026, en España la V16 conectada sustituye a los triángulos de emergencia." },
      { pregunta: "¿Sirve el inflador si la rueda tiene un corte?", respuesta: "No. Sirve para pinchazos lentos o para ajustar la presión. Con un corte o un reventón, llama a la asistencia." },
      PREGUNTA_AFILIADO,
    ],
  },
  {
    slug: "organizar-maletero-coche-electrico",
    titulo: "Cómo organizar el maletero de un coche eléctrico",
    h1: "Organizar el maletero de tu eléctrico: bandejas y organizadores",
    descripcion: "Bandejas a medida y organizadores plegables para el maletero: cómo llevar la compra, el equipaje y los cables de carga ordenados, con precios.",
    resumen: "Bandejas a medida y cajas plegables para que nada vaya rodando por el maletero.",
    intro: [
      "En un eléctrico el maletero tiene un invitado fijo: el cable de carga. Si además llevas la compra, la bolsa del gimnasio o el carro del niño, el orden se nota.",
      "La combinación que mejor funciona es una bandeja a medida que proteja el piso y un organizador plegable con compartimentos que puedas quitar cuando necesites todo el espacio.",
    ],
    comoElegir: [
      "La bandeja va a medida: mira tu modelo, tus años y si es para el piso alto o el bajo.",
      "En los organizadores, compara los litros y las medidas con tu maletero.",
      "Busca base antideslizante o velcro para que no se desplace en las curvas.",
      "Si tu coche tiene doble fondo o frunk, guarda ahí el cable y deja arriba el espacio útil.",
    ],
    bloques: [
      { titulo: "Organizadores plegables", categoria: "maletero", buscar: "organizador|plegable|bolsa" },
      { titulo: "Bandejas y alfombrillas de maletero a medida", categoria: "maletero", buscar: "alfombrilla|bandeja|cubeta|protector" },
      { titulo: "Para limpiarlo: aspiradores de mano", categoria: "aspiradores" },
    ],
    preguntas: [
      { pregunta: "¿Bandeja de goma o alfombrilla de moqueta?", respuesta: "La bandeja de goma o TPE con bordes altos retiene agua y barro; la moqueta queda más bonita pero se ensucia antes." },
      PREGUNTA_AFILIADO,
    ],
  },
  {
    slug: "accesorios-baratos-coche-electrico",
    titulo: "Accesorios baratos para coche eléctrico por menos de 20 €",
    h1: "Accesorios para tu eléctrico por menos de 20 €",
    descripcion: "Accesorios útiles para coche eléctrico por menos de 20 € en Amazon.es: soportes, cargadores USB-C, organizadores y más, con su precio revisado.",
    resumen: "Pequeñas mejoras útiles para el coche que no pasan de 20 €.",
    intro: [
      "No todo lo útil es caro. Un buen soporte de móvil, un cargador USB-C de mechero o un organizador de consola cambian el día a día del coche por poco dinero.",
      "Esta lista se calcula sola con los productos del catálogo que hoy cuestan 20 € o menos, ordenados por descuento.",
    ],
    comoElegir: [
      "Barato no significa a medida: si el producto nombra un modelo, comprueba que sea el tuyo.",
      "En cargadores USB-C, mira la potencia por puerto.",
      "Revisa la fecha del precio: en productos baratos, unos céntimos cambian el descuento.",
    ],
    bloques: [
      { titulo: "Por menos de 20 €, con más descuento", maxEuros: 20, orden: "descuento" },
      { titulo: "Por menos de 20 €, los más baratos", maxEuros: 20, orden: "barato" },
    ],
    preguntas: [PREGUNTA_AFILIADO],
  },
  guiaModelo("kia-ev3", "Kia EV3", {
    intro: "El Kia EV3 es el SUV eléctrico compacto de Kia que se vende desde 2024, con una consola central amplia y un maletero con doble fondo. Es de los modelos con más accesorios a medida de nuestro catálogo.",
    desde: "desde 2024",
    consejo: "Algunos accesorios del EV3 distinguen el acabado GT Line o la versión Earth: si la ficha los nombra, revisa el tuyo.",
  }),
  guiaModelo("renault-5-e-tech", "Renault 5 E-Tech", {
    intro: "El Renault 5 E-Tech es el urbano eléctrico de Renault que se vende desde 2024. Comparte muchas piezas de interior con el Renault 4 E-Tech, y algunos accesorios valen para los dos.",
    desde: "desde 2024",
    consejo: "Si la ficha dice que vale para el 5 y el 4 E-Tech, revisa que el hueco o la pantalla sean los mismos en tu versión.",
  }),
  guiaModelo("byd-dolphin-surf", "BYD Dolphin Surf", {
    intro: "El BYD Dolphin Surf es el urbano eléctrico de BYD que llegó en 2025 (en otros mercados se vende como Seagull). Ya hay alfombrillas, bandejas y organizadores a medida para él.",
    desde: "desde 2025",
    consejo: "No lo confundas con el BYD Dolphin, que es un modelo más grande con otras medidas.",
  }),
  guiaModelo("leapmotor-b10", "Leapmotor B10", {
    intro: "El Leapmotor B10 es el SUV eléctrico compacto de Leapmotor que se vende en Europa desde 2025. Su consola tiene varios huecos donde los organizadores a medida ayudan mucho.",
    desde: "desde 2025",
    consejo: "Muchas fichas indican si el accesorio es para volante a la izquierda (LHD): es el de los coches vendidos en España.",
  }),
  guiaModelo("byd-atto-2", "BYD Atto 2", {
    intro: "El BYD Atto 2 es el SUV urbano eléctrico de BYD. Hay versión eléctrica y versión híbrida enchufable (DM-i), y algunas piezas cambian entre ellas.",
    desde: "eléctrico o DM-i, y año",
    consejo: "Revisa si la ficha es para el Atto 2 eléctrico o para el DM-i: hay organizadores que solo valen para uno de los dos.",
  }),
];

/** Comparativas y análisis que escribe cada día el workflow «Artículos automáticos» (scripts/articulos-auto.mjs, 17/12/2026). */
const GUIAS_AUTO = guiasAuto as unknown as Guia[];

/** Guías publicadas hoy: las de siempre y las nuevas cuya fecha ha llegado. */
export const GUIAS: Guia[] = [...GUIAS_DE_SIEMPRE, ...GUIAS_NUEVAS, ...GUIAS_TEMPORADA, ...GUIAS_DEMANDA, ...GUIAS_AUTO].filter(yaPublicado);

/** Todas, también las programadas (para el calendario y las pruebas). */
export const TODAS_LAS_GUIAS: Guia[] = [...GUIAS_DE_SIEMPRE, ...GUIAS_NUEVAS, ...GUIAS_TEMPORADA, ...GUIAS_DEMANDA, ...GUIAS_AUTO];

export const GUIA_POR_SLUG = new Map(GUIAS.map((g) => [g.slug, g]));

/**
 * Guías para «Sigue leyendo»: primero las que comparten categorías (y modelo) y, en empate, las siguientes
 * de la lista en orden circular, para que todas reciban enlaces y no solo las primeras.
 */
export function guiasRelacionadas(guia: Guia, cuantas = 4): Guia[] {
  const categorias = (g: Guia) => new Set(g.bloques.flatMap((b) => (b.categoria ? [b.categoria] : [])));
  const suyas = categorias(guia);
  const desde = GUIAS.findIndex((g) => g.slug === guia.slug);
  const parecido = (g: Guia) => {
    const otras = categorias(g);
    const comunes = [...suyas].filter((c) => otras.has(c)).length;
    return comunes / (new Set([...suyas, ...otras]).size || 1);
  };
  const circular = [...GUIAS.slice(desde + 1), ...GUIAS.slice(0, desde)];
  const ordenadas = circular.map((g) => ({ g, n: parecido(g) })).sort((a, b) => b.n - a.n);
  const elegidas = ordenadas.slice(0, cuantas - 1).map((x) => x.g);
  const resto = circular.filter((g) => !elegidas.includes(g));
  return [...elegidas, ...resto.slice(0, 1)];
}

/** Guías de una categoría para enlazarlas desde su página: primero las más centradas en ella. */
export function guiasDeCategoria(categoria: string, cuantas = 5): Guia[] {
  return GUIAS.map((g) => ({ g, peso: g.bloques.filter((b) => b.categoria === categoria).length / (g.bloques.length || 1) }))
    .filter((x) => x.peso > 0)
    .sort((a, b) => b.peso - a.peso)
    .slice(0, cuantas)
    .map((x) => x.g);
}

/** Guías para enlazar desde una ficha: primero la de su modelo y después las de su categoría. */
export function guiasDeProducto(producto: { titulo: string; categoria: string; modelos?: string; slug?: string }, cuantas = 3): Guia[] {
  const delModelo = GUIAS.filter((g) => g.version && producto.modelos && g.h1.includes(producto.modelos));
  const resto = guiasDeCategoria(producto.categoria, cuantas);
  return [...new Set([...delModelo, ...resto])].slice(0, cuantas);
}

/** Guías de selección (todas las que no son de un modelo). */
export function guiasMejores(): Guia[] {
  return GUIAS.filter((g) => !g.version);
}

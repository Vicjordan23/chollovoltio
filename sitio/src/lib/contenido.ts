import { MODELOS_WEB, type IdCategoria, type IdModelo, type PreguntaFrecuente } from "@/core";
import top from "@/datos/coches-top.json";

/**
 * Textos editoriales de las páginas de cada modelo (hubs). Son consejos generales de compra, sin datos inventados:
 * los números (productos, precios, fechas) se calculan aparte con el catálogo real.
 */

export interface HubModelo {
  modelo: IdModelo;
  /** «Kia EV3». */
  nombre: string;
  /** Texto corto para títulos: «Kia EV3 (desde 2024)». */
  completo: string;
  parrafos: string[];
  preguntas: PreguntaFrecuente[];
  /** Párrafo de compatibilidad para las páginas de categoría del modelo. */
  nota: string;
}

/** Tipos que van a medida de cada modelo: en su página se enseñan solo los productos de ese modelo. */
export const A_MEDIDA = ["alfombrillas", "maletero", "consola", "pantalla"] as const;

const PRECIO_FINAL: PreguntaFrecuente = {
  pregunta: "¿El precio que veo es el final?",
  respuesta: "Es el precio de Amazon.es en la última revisión; se actualiza cada día. Confirma el importe en Amazon antes de pagar.",
};

const UNIVERSALES =
  "Además de lo que va a medida, aquí también aparecen los accesorios universales que sirven en cualquier eléctrico: cables Tipo 2, balizas V16, infladores, cargadores USB-C, soportes de móvil y organizadores plegables.";

const ESCRITOS: Record<string, HubModelo> = {
  "kia-ev3": {
    modelo: "kia-ev3",
    nombre: "Kia EV3",
    completo: "Kia EV3 (desde 2024)",
    parrafos: [
      "El Kia EV3 es el SUV eléctrico compacto de Kia que se vende desde 2024. Tiene un suelo plano, una consola central amplia y un maletero con doble fondo, así que alfombrillas, bandejas y organizadores a medida le sacan mucho partido.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Hay diferencias entre versiones del EV3 para los accesorios?", respuesta: "Algunas fichas distinguen el acabado GT Line o Earth, sobre todo en organizadores de consola y protectores de pantalla. Si la ficha los nombra, comprueba el tuyo." },
      { pregunta: "¿Las alfombrillas incluyen el maletero?", respuesta: "Depende del juego: unos traen solo el habitáculo y otros añaden el maletero o el frunk. Lo indica cada ficha." },
      PRECIO_FINAL,
    ],
    nota: "Para el Kia EV3, comprueba que el producto indique 2024 o posterior y, si lo menciona, tu acabado.",
  },
  "byd-dolphin-surf": {
    modelo: "byd-dolphin-surf",
    nombre: "BYD Dolphin Surf",
    completo: "BYD Dolphin Surf (desde 2025)",
    parrafos: [
      "El BYD Dolphin Surf es el urbano eléctrico de BYD que llegó a Europa en 2025; en otros mercados se vende como Seagull. Es más pequeño que el BYD Dolphin, así que sus accesorios a medida no son intercambiables.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del BYD Dolphin?", respuesta: "Lo universal sí. Lo que va a medida (alfombrillas, bandejas, protectores de pantalla) no, porque el Dolphin Surf es otro coche con otras medidas." },
      PRECIO_FINAL,
    ],
    nota: "Para el BYD Dolphin Surf, comprueba que la ficha diga Dolphin Surf (o Seagull) y no solo Dolphin.",
  },
  "leapmotor-b10": {
    modelo: "leapmotor-b10",
    nombre: "Leapmotor B10",
    completo: "Leapmotor B10 (desde 2025)",
    parrafos: [
      "El Leapmotor B10 es el SUV eléctrico compacto de Leapmotor que se vende en Europa desde 2025. Su consola central tiene varios huecos abiertos donde las bandejas y cajas a medida evitan que todo vaya suelto.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Qué significa LHD en las fichas?", respuesta: "Volante a la izquierda (left-hand drive), que es el de los coches vendidos en España. Si una alfombrilla es solo para RHD, no te vale." },
      PRECIO_FINAL,
    ],
    nota: "Para el Leapmotor B10, comprueba que la ficha indique 2025 o posterior y volante a la izquierda si lo menciona.",
  },
  "renault-5-e-tech": {
    modelo: "renault-5-e-tech",
    nombre: "Renault 5 E-Tech",
    completo: "Renault 5 E-Tech (desde 2024)",
    parrafos: [
      "El Renault 5 E-Tech es el urbano eléctrico de Renault que se vende desde 2024. Comparte buena parte del interior con el Renault 4 E-Tech, y algunos organizadores y protectores valen para los dos.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen para el Renault 4 E-Tech?", respuesta: "Algunos sí, y la ficha lo dice de forma expresa. Si solo nombra el 5, no des por hecho que encaje en el 4." },
      PRECIO_FINAL,
    ],
    nota: "Para el Renault 5 E-Tech, comprueba que la ficha indique 2024 o posterior y si vale también para el 4 E-Tech.",
  },
  "byd-atto-2": {
    modelo: "byd-atto-2",
    nombre: "BYD Atto 2",
    completo: "BYD Atto 2",
    parrafos: [
      "El BYD Atto 2 es el SUV urbano de BYD. Se vende en versión eléctrica y en híbrida enchufable (DM-i), y algunos accesorios de consola cambian entre una y otra, así que conviene leer bien cada ficha.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Los accesorios del Atto 2 eléctrico valen para el DM-i?", respuesta: "No siempre. Hay organizadores de consola que solo encajan en una de las dos versiones; la ficha suele avisarlo." },
      PRECIO_FINAL,
    ],
    nota: "Para el BYD Atto 2, comprueba si la ficha es para la versión eléctrica, la DM-i o las dos, y el año.",
  },
  "byd-seal": {
    modelo: "byd-seal",
    nombre: "BYD Seal",
    completo: "BYD Seal",
    parrafos: [
      "El BYD Seal es la berlina eléctrica de BYD, a la venta en Europa desde 2023. Aquí tienes sus accesorios a medida y todos los universales.",
      UNIVERSALES,
    ],
    preguntas: [PRECIO_FINAL],
    nota: "Para el BYD Seal, comprueba que la ficha nombre el Seal (no el Seal U, que es otro modelo).",
  },
  "xpeng-g6": {
    modelo: "xpeng-g6",
    nombre: "Xpeng G6",
    completo: "Xpeng G6",
    parrafos: [
      "El Xpeng G6 es un SUV eléctrico de corte cupé. Lleva una pantalla central grande, consola amplia y un suelo bastante plano, así que lo más útil a medida son las alfombrillas, el protector de pantalla y los organizadores de consola.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Cambian los accesorios con la actualización del G6?", respuesta: "Puede ser. El coche se ha renovado y algunas piezas de consola y pantalla no coinciden. Compara el año de tu coche con el de la ficha." },
      { pregunta: "¿Valen los accesorios del Xpeng G9?", respuesta: "Solo los universales. El G9 es más grande y tiene otras medidas." },
      PRECIO_FINAL,
    ],
    nota: "Para el Xpeng G6, comprueba que la ficha nombre el G6 y el año de tu coche, antes o después de la actualización.",
  },
  "volvo-ex30": {
    modelo: "volvo-ex30",
    nombre: "Volvo EX30",
    completo: "Volvo EX30 (desde 2024)",
    parrafos: [
      "El Volvo EX30 es el SUV eléctrico más pequeño de Volvo. Lo controla todo desde una pantalla central vertical y tiene la guantera y los huecos en el centro, por eso se buscan tanto los protectores de pantalla y los organizadores de consola.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del EX30 Cross Country?", respuesta: "Casi todo el interior coincide, pero confírmalo en la ficha. Lo exterior puede cambiar." },
      { pregunta: "¿Merece la pena proteger la pantalla?", respuesta: "Sí, porque la usas para todo. Elige un cristal cortado para el EX30 y mira si trae guía de colocación." },
      PRECIO_FINAL,
    ],
    nota: "Para el Volvo EX30, comprueba que la ficha nombre el EX30 y no el EX40 ni el XC40, que son otros coches.",
  },
  "leapmotor-t03": {
    modelo: "leapmotor-t03",
    nombre: "Leapmotor T03",
    completo: "Leapmotor T03",
    parrafos: [
      "El Leapmotor T03 es un urbano eléctrico de cuatro plazas. En un coche tan pequeño ayudan mucho las alfombrillas a medida, los organizadores que aprovechan los huecos y un maletero bien recogido.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Cabe un organizador en el maletero del T03?", respuesta: "Uno plegable y pequeño, sí. Mide el hueco antes: el maletero es corto si no abates los asientos." },
      { pregunta: "¿Valen los accesorios del B10 o el B05?", respuesta: "No los que van a medida. Son coches de otro tamaño." },
      PRECIO_FINAL,
    ],
    nota: "Para el Leapmotor T03, comprueba que la ficha nombre el T03 y que sea para volante a la izquierda.",
  },
  "skoda-elroq": {
    modelo: "skoda-elroq",
    nombre: "Skoda Elroq",
    completo: "Skoda Elroq (desde 2025)",
    parrafos: [
      "El Skoda Elroq es el SUV eléctrico compacto de Skoda. Tiene un maletero amplio y mucho hueco en la consola, así que una bandeja de maletero a medida y un organizador son de lo primero que se nota.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del Skoda Enyaq?", respuesta: "Algunos de consola se anuncian para los dos, porque se parecen por dentro. Alfombrillas de maletero y bandejas no: el Enyaq es más largo." },
      { pregunta: "¿La bandeja va en el piso alto o en el bajo?", respuesta: "Depende de tu maletero. Mira en la ficha para qué posición del suelo está hecha." },
      PRECIO_FINAL,
    ],
    nota: "Para el Skoda Elroq, comprueba que la ficha nombre el Elroq y no solo el Enyaq.",
  },
  "byd-atto-3": {
    modelo: "byd-atto-3",
    nombre: "BYD Atto 3",
    completo: "BYD Atto 3",
    parrafos: [
      "El BYD Atto 3 es el SUV compacto eléctrico de BYD y uno de los primeros que llegó a España. En otros países se vende como Yuan Plus, un nombre que verás en muchas fichas. Su pantalla giratoria pide un protector cortado a su medida.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Es lo mismo que el Yuan Plus?", respuesta: "Es el mismo coche con otro nombre. Aun así, comprueba el año y que la pieza sea para volante a la izquierda." },
      { pregunta: "¿Qué protector de pantalla necesito?", respuesta: "Uno hecho para el Atto 3 y para el tamaño de tu pantalla, que cambia según la versión." },
      PRECIO_FINAL,
    ],
    nota: "Para el BYD Atto 3, comprueba el año y el tamaño de pantalla. Si la ficha dice Yuan Plus, confirma que sirve en Europa.",
  },
  "volkswagen-id-4": {
    modelo: "volkswagen-id-4",
    nombre: "Volkswagen ID.4",
    completo: "Volkswagen ID.4",
    parrafos: [
      "El Volkswagen ID.4 es un SUV eléctrico familiar que se vende desde 2021. Hay mucha oferta a medida y ha tenido cambios en el interior, sobre todo en la pantalla, así que el año importa.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del ID.5?", respuesta: "Los del habitáculo suelen coincidir porque comparten base. Los del maletero no siempre: el ID.5 tiene otra trasera." },
      { pregunta: "¿Qué pantalla tiene mi ID.4?", respuesta: "Depende del año. Mídela en diagonal o míralo en el manual antes de pedir el protector." },
      PRECIO_FINAL,
    ],
    nota: "Para el Volkswagen ID.4, comprueba el año: la pantalla y parte de la consola han cambiado.",
  },
  "geely-e2": {
    modelo: "geely-e2",
    nombre: "Geely E2",
    completo: "Geely E2",
    parrafos: [
      "El Geely E2 es un urbano eléctrico recién llegado a España. En otros mercados se llama EX2 o Xingyuan, y muchos accesorios aparecen con esos nombres.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del Geely EX2 o Xingyuan?", respuesta: "Es el mismo modelo en otros mercados, pero confirma que la pieza sea para volante a la izquierda y para tu año." },
      { pregunta: "Hay pocas opiniones, ¿me fío?", respuesta: "El coche es nuevo y es normal. Mira las fotos, quién vende y que la devolución sea gratuita." },
      PRECIO_FINAL,
    ],
    nota: "Para el Geely E2, comprueba que la ficha nombre el E2 (o EX2) y que sea para volante a la izquierda.",
  },
  "deepal-s05": {
    modelo: "deepal-s05",
    nombre: "Deepal S05",
    completo: "Deepal S05",
    parrafos: [
      "El Deepal S05 es el SUV compacto de Deepal, la marca de eléctricos de Changan. Es un coche reciente en España y la mayoría de sus accesorios vienen de vendedores especializados en modelos chinos.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del Deepal S07?", respuesta: "Los que van a medida, no: es un coche más grande." },
      { pregunta: "¿Qué miro en las alfombrillas?", respuesta: "Que nombren el S05, que sean para volante a la izquierda y qué piezas incluye el juego." },
      PRECIO_FINAL,
    ],
    nota: "Para el Deepal S05, comprueba que la ficha nombre el S05 y no el S07.",
  },
  "kia-ev2": {
    modelo: "kia-ev2",
    nombre: "Kia EV2",
    completo: "Kia EV2 (desde 2026)",
    parrafos: [
      "El Kia EV2 es el SUV eléctrico más pequeño de Kia. Como lleva poco tiempo a la venta, cada mes salen accesorios nuevos a medida: conviene revisar el catálogo de vez en cuando.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del Kia EV3?", respuesta: "Los universales, sí. Alfombrillas, bandejas y protectores no: el EV3 es más grande." },
      { pregunta: "¿Cambia algo entre la versión de cuatro y la de cinco plazas?", respuesta: "La parte trasera puede cambiar. Si compras alfombrillas o fundas para detrás, comprueba para cuál son." },
      PRECIO_FINAL,
    ],
    nota: "Para el Kia EV2, comprueba que la ficha nombre el EV2 y no el EV3.",
  },
  "leapmotor-b05": {
    modelo: "leapmotor-b05",
    nombre: "Leapmotor B05",
    completo: "Leapmotor B05",
    parrafos: [
      "El Leapmotor B05 es el compacto eléctrico de Leapmotor, más bajo que el B10. Comparten marca y estilo de interior, pero no las medidas de alfombrillas ni de maletero.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del B10?", respuesta: "Algunos organizadores de consola se anuncian para los dos. Alfombrillas y bandejas, no." },
      { pregunta: "¿Qué compro primero?", respuesta: "Alfombrillas a medida y protector de pantalla. Después, un organizador de consola." },
      PRECIO_FINAL,
    ],
    nota: "Para el Leapmotor B05, comprueba que la ficha nombre el B05 y que sea para volante a la izquierda.",
  },
  "cupra-raval": {
    modelo: "cupra-raval",
    nombre: "Cupra Raval",
    completo: "Cupra Raval (desde 2026)",
    parrafos: [
      "El Cupra Raval es el urbano eléctrico de Cupra. Es un modelo muy reciente, así que el catálogo a medida todavía está creciendo.",
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: "¿Valen los accesorios del Cupra Born?", respuesta: "No los que van a medida. El Born es otro coche y más grande." },
      { pregunta: "¿Comparte accesorios con el Volkswagen ID. Polo?", respuesta: "Son coches parecidos por debajo, pero el interior cambia. Compra solo lo que nombre el Raval." },
      PRECIO_FINAL,
    ],
    nota: "Para el Cupra Raval, comprueba que la ficha nombre el Raval y no el Born.",
  },
};

/** Página de un modelo sin texto escrito a mano: solo datos ciertos (ventas de ANFAC y lo que hay en el catálogo). */
function hubGenerico(m: { id: IdModelo; nombre: string }): HubModelo {
  const t = top.modelos.find((c) => c.id === m.id);
  const ventas = t
    ? `El ${m.nombre} está entre los eléctricos más vendidos en España (puesto ${t.puesto} en las matriculaciones de 2026 según ANFAC). `
    : "";
  return {
    modelo: m.id,
    nombre: m.nombre,
    completo: m.nombre,
    parrafos: [
      `${ventas}Aquí reunimos los accesorios de Amazon.es que nombran el ${m.nombre} en su ficha: alfombrillas, maletero, consola, pantalla y más.`,
      UNIVERSALES,
    ],
    preguntas: [
      { pregunta: `¿Cómo sé si un accesorio vale para mi ${m.nombre}?`, respuesta: "Lo que va a medida debe nombrar el modelo y su año en la ficha. Si tu coche tiene otro acabado o es de otro año, compruébalo antes de comprar." },
      PRECIO_FINAL,
    ],
    nota: `Para el ${m.nombre}, comprueba que la ficha nombre tu modelo y su año.`,
  };
}

/** Páginas de modelo: solo los modelos que la web ofrece (con accesorios suficientes), con su texto escrito o el genérico. */
export const HUBS: Record<string, HubModelo> = Object.fromEntries(MODELOS_WEB.map((m) => [m.id, ESCRITOS[m.id] ?? hubGenerico(m)]));

/** Consejo de compra por tipo de producto (genérico y verdadero para cualquier modelo). */
export const CONSEJOS_CATEGORIA: Record<IdCategoria, string> = {
  carga:
    "Antes de comprar un cable o un cargador portátil, mira el conector (Tipo 2 en Europa), la potencia en alterna que admite tu coche y el largo del cable. Un cable de más potencia que la de tu coche no carga más rápido.",
  "cargadores-usb":
    "En un cargador de mechero, lo que importa es la potencia por puerto USB-C (20 W o más para un móvil actual) y que quepa en el hueco de la toma de 12 V de tu coche.",
  alfombrillas:
    "Las alfombrillas a medida cubren mejor el suelo y retienen el agua y el barro, pero cada modelo tiene un suelo distinto: comprueba los años y si el juego incluye plazas traseras y maletero. Las de TPE o goma se limpian con agua.",
  maletero:
    "Para el maletero, las bandejas a medida protegen el piso y los organizadores plegables ordenan la carga. Mira si la bandeja es para el piso alto o el bajo y compara los litros del organizador con tu maletero.",
  consola:
    "Los organizadores de consola aprovechan huecos concretos de cada modelo. Revisa los años y la versión (eléctrica o híbrida, acabado) y que no tapen el cargador inalámbrico ni los USB.",
  pantalla:
    "Un protector de cristal templado reduce arañazos y huellas; el acabado mate quita reflejos a costa de algo de nitidez. Elige las pulgadas exactas de tu pantalla y fíjate en si trae guía de colocación.",
  soportes:
    "Para el móvil, mira cómo se sujeta (imán, pinza, ventosa) y dónde va montado. En muchos eléctricos las rejillas del aire son finas o están escondidas, y un soporte de salpicadero funciona mejor.",
  camaras:
    "En una dashcam, compara la resolución, si graba delante y detrás y si tiene modo aparcamiento. Para grabar con el coche parado suele hacer falta un kit a la caja de fusibles.",
  infladores:
    "Un inflador con parada automática te deja elegir la presión y olvidarte. Muchos eléctricos no traen rueda de repuesto: tener uno en el maletero ayuda con los pinchazos lentos.",
  aspiradores:
    "En un aspirador de mano, mira la succión, la autonomía y cómo se carga. Con carga por USB-C puedes recargarlo en el propio coche.",
  parasoles:
    "Un parasol debe cubrir todo el parabrisas y dejar hueco para el espejo y la cámara. Los de paraguas se ponen en segundos; los plegables suelen cubrir mejor los bordes.",
  emergencia:
    "La baliza V16 tiene que ser conectada a la DGT 3.0 y homologada. Mira cuántos años de conexión incluye y qué pila usa.",
  otros: "Productos variados que no encajan en las demás categorías: revisa en cada ficha para qué modelo y año están pensados.",
  "neveras":
    "En una nevera para el coche, distingue la de compresor (enfría de verdad) de la termoeléctrica (baja unos grados respecto al ambiente). Mira los litros, si va a 12 V y si tiene protección de batería.",
  "fundas":
    "Las fundas universales deben dejar libres los airbags laterales del asiento: busca que el anuncio lo indique. Compara también si son para delanteros, traseros o el juego completo.",
  "mascotas":
    "Para viajar con perro, una funda tipo hamaca protege el asiento trasero y evita que pase adelante. Mira que sea impermeable, que tenga aberturas para los cinturones y que no tape los anclajes.",
  "asiento":
    "Un organizador de respaldo ordena la parte de atrás. Comprueba cómo se sujeta al reposacabezas y si tiene soporte para tablet o bolsillos aislantes.",
  "accesorios-carga":
    "Una bolsa o un soporte para el cable de carga evita llevarlo suelto por el maletero. Mira que quepa tu cable (los de 5 m y 22 kW abultan) y que el adaptador, si lo compras, esté certificado.",
  "arrancadores":
    "Los eléctricos también tienen batería de 12 V y puede descargarse. Un arrancador portátil sirve para despertarla: mira los amperios de pico y que tenga protección contra inversión de polaridad.",
  "limpieza":
    "Para limpiar el interior, microfibras y productos que no dejen brillo en pantallas. En la carrocería, champú de pH neutro y nada de cepillos duros en la pintura.",
  "invierno":
    "Una funda antihielo ahorra rascar el parabrisas, aunque muchos eléctricos pueden preclimatizar desde la app. Mira que cubra todo el cristal y que se sujete bien a las puertas o con imanes.",
  "seguridad":
    "Un martillo rompecristales con cortacinturones debe ir a mano del conductor, no en la guantera. Mira cómo se fija y que el cortacinturones esté protegido.",
  "luces":
    "Las luces LED de interior se alimentan por USB o 12 V. Evita las que deslumbran al conducir y que obligan a pasar cables por zonas de airbags.",
  "llaves":
    "Las fundas de llave van a medida del mando de cada marca: compara la forma y los botones con tu llave y mira si es de silicona, TPU o piel, y si trae llavero.",
};

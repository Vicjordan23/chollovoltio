import type { IdModelo, PreguntaFrecuente } from "@/core";
import { yaPublicado } from "./calendario";
import type { Ranking } from "./ranking-motor";

/**
 * Artículos «Los mejores…». El texto editorial son consejos generales verdaderos; los productos, sus datos y el orden
 * salen del catálogo en cada build (ver ranking-motor.ts). Si un artículo se queda con menos de 3 productos, no se publica.
 */

const AFILIADO: PreguntaFrecuente = {
  pregunta: "¿Cobráis por recomendar estos productos?",
  respuesta:
    "Los enlaces son de afiliado: si compras, Amazon nos paga una pequeña comisión y a ti te cuesta lo mismo. El orden de la lista no depende de la comisión: sale de lo que anuncia cada ficha y del precio de hoy.",
};

const PROBADO: PreguntaFrecuente = {
  pregunta: "¿Habéis probado estos productos?",
  respuesta:
    "No. Comparamos lo que anuncia cada vendedor en Amazon.es y el precio revisado a diario. Por eso decimos «según la ficha» y no inventamos notas ni pruebas.",
};

const kw = (v: string) => `${v.replace(".", ",")} kW`;

// ─────────────────────────── Generales ───────────────────────────

const ASPIRADORES: Ranking = {
  slug: "mejores-aspiradores-de-coche",
  titulo: "Los mejores aspiradores de coche sin cable",
  h1: "Los mejores aspiradores de coche sin cable",
  descripcion: "Comparamos los aspiradores de mano para coche de Amazon.es: succión, batería, filtro y carga por USB-C, con el precio de hoy y cuál elegir según tu caso.",
  resumen: "Succión, batería, filtro HEPA y carga USB-C, comparados.",
  grupo: "Interior",
  filtro: { categoria: "aspiradores" },
  respuesta: "Si limpias a menudo el coche, prioriza la succión (en Pa o kPa) y un motor sin escobillas; si solo es para migas y arena, cualquiera de la lista sirve y manda el precio.",
  intro: [
    "Un aspirador de mano sin cable es de lo más práctico para un eléctrico: lo cargas por USB y lo usas en el propio coche mientras carga. Los hay desde 20 € y casi todos prometen cifras de succión muy altas.",
    "Las cifras de succión que anuncian los vendedores no se miden igual en todas las marcas, así que úsalas para comparar dentro de una misma gama más que como verdad absoluta.",
  ],
  datos: [
    { etiqueta: "Succión", re: "(\\d[\\d.,]*\\s?k?pa)\\b" },
    { etiqueta: "Batería", re: "(\\d[\\d.]*\\s?mah)" },
    { etiqueta: "Filtro HEPA", re: "hepa" },
    { etiqueta: "Motor sin escobillas", re: "sin escobillas|brushless" },
  ],
  pros: [
    { re: "(\\d[\\d.,]*\\s?k?pa)\\b", texto: "Anuncia una succión de $1." },
    { re: "sin escobillas|brushless", texto: "Motor sin escobillas: suele durar más y calentarse menos." },
    { re: "hepa", texto: "Filtro HEPA lavable, según la ficha." },
    { re: "(\\d[\\d.]*\\s?mah)", texto: "Batería de $1." },
    { re: "pantalla|led", texto: "Indicador o luz LED para ver la carga o las zonas oscuras." },
    { re: "s[oó]lidos y l[ií]quidos|l[ií]quidos", texto: "Admite líquidos además de sólidos." },
    { re: "4 en 1|3 en 1|soplador|inflar", texto: "Multiusos: también sopla o infla, según la ficha." },
  ],
  faltas: [
    { re: "mah|bater[ií]a de", texto: "La ficha no dice la capacidad de la batería." },
    { re: "usb.?c|tipo.?c", texto: "No consta carga por USB-C." },
  ],
  casos: [
    { caso: "Pelos de perro", re: "mascota|pelo", porque: "La ficha lo anuncia para pelo de mascotas." },
    { caso: "Derrames y líquidos", re: "l[ií]quidos", porque: "Admite líquidos según el vendedor." },
  ],
  queMirar: [
    "Succión: más Pa o kPa suele ser mejor, pero compara entre productos parecidos.",
    "Autonomía y batería: con 15-20 minutos da para un coche entero.",
    "Carga por USB-C: la puedes hacer en el propio coche.",
    "Boquillas: una estrecha para las guías de los asientos y un cepillo para tapicería.",
    "Filtro lavable (mejor si es HEPA) para no comprar recambios.",
  ],
  errores: [
    "Fiarse solo de la cifra de succión: no todas las marcas la miden igual.",
    "Comprar uno sin boquilla estrecha: entre asientos y consola es donde más falta hace.",
    "Guardarlo con el depósito lleno: el filtro se apelmaza y pierde fuerza.",
  ],
  preguntas: [
    { pregunta: "¿Puedo cargar el aspirador en el coche?", respuesta: "Si se carga por USB-C, sí: con un cargador de mechero o el USB del coche. Comprueba en la ficha el tipo de conector." },
    { pregunta: "¿Cuánta succión necesito?", respuesta: "Para migas, arena y polvo, casi cualquiera de esta lista basta. Para pelo de perro incrustado en la moqueta, busca más succión y un cepillo de goma." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "aspiradores-coche",
};

const INFLADORES: Ranking = {
  slug: "mejores-infladores-de-neumaticos",
  titulo: "Los mejores infladores de neumáticos portátiles",
  h1: "Los mejores infladores de neumáticos portátiles",
  descripcion: "Infladores y compresores de aire portátiles para el coche eléctrico: presión máxima, batería, caudal y parada automática, con precio de Amazon.es.",
  resumen: "Presión, batería, caudal y parada automática.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "infladores" },
  respuesta: "Para un coche, lo imprescindible es la parada automática a la presión que marques y una batería que dé para varias ruedas; los 150 PSI que anuncian casi todos sobran para un turismo.",
  intro: [
    "Muchos eléctricos no llevan rueda de repuesto, solo un kit antipinchazos. Un inflador portátil permite revisar las presiones en casa y salir del paso con un pinchazo lento.",
    "La presión de un turismo ronda los 2,3-2,9 bar, así que lo que distingue a unos de otros no es la presión máxima sino la batería, el caudal y lo cómodo que sea de usar.",
  ],
  datos: [
    { etiqueta: "Presión máx.", re: "(\\d{2,3}\\s?psi)" },
    { etiqueta: "Batería", re: "(\\d[\\d.]*\\s?mah)" },
    { etiqueta: "Caudal", re: "(\\d+\\s?l/min)" },
    { etiqueta: "Parada automática", re: "(apagado|parada|stop) autom[aá]tic|auto.?stop" },
  ],
  pros: [
    { re: "(apagado|parada|stop) autom[aá]tic|auto.?stop", texto: "Se para solo al llegar a la presión que marques." },
    { re: "(\\d[\\d.]*\\s?mah)", texto: "Batería de $1: no depende de la toma de 12 V." },
    { re: "(\\d+\\s?l/min)", texto: "Caudal anunciado de $1." },
    { re: "pantalla|digital|lcd", texto: "Pantalla digital con la presión." },
    { re: "luz|led|linterna", texto: "Luz para usarlo de noche." },
    { re: "boquillas|adaptadores", texto: "Incluye boquillas para balones y bicis." },
  ],
  contras: [{ re: "12\\s?v(?!.*bater)", texto: "Funciona con cable de 12 V: mira que llegue a las cuatro ruedas." }],
  faltas: [{ re: "(apagado|parada|stop) autom[aá]tic|auto.?stop", texto: "La ficha no menciona parada automática." }],
  casos: [
    { caso: "Llevarlo siempre en el coche", re: "peque[ñn]o|mini|compact", porque: "Formato compacto según la ficha." },
    { caso: "Inflar rápido varias ruedas", re: "\\d+\\s?l/min", porque: "Indica el caudal, útil para comparar velocidad." },
  ],
  queMirar: [
    "Parada automática: marcas la presión y se apaga solo.",
    "Batería o cable de 12 V: con batería es más cómodo; con cable no se queda sin carga.",
    "Caudal (L/min): cuanto más, antes termina.",
    "Unidades: que muestre bar, que es lo que pone en el marco de la puerta.",
    "Ruido y calor: los muy pequeños se calientan si inflas una rueda entera desde cero.",
  ],
  errores: [
    "Inflar con los neumáticos calientes tras un viaje: la lectura sale alta.",
    "Dejarlo descargado meses en el maletero: cárgalo de vez en cuando.",
    "Pensar que sustituye a una reparación: con un pinchazo grande, llama a asistencia.",
  ],
  preguntas: [
    { pregunta: "¿Qué presión necesitan los neumáticos de mi eléctrico?", respuesta: "La indica la etiqueta del marco de la puerta del conductor o el manual. Suele estar entre 2,3 y 2,9 bar según carga y modelo." },
    { pregunta: "¿Sirve para una rueda totalmente desinflada?", respuesta: "Sí, pero tardará más y los modelos pequeños pueden necesitar pausas para enfriarse. Revisa el tiempo de uso continuo en la ficha." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "infladores-neumaticos",
};

const CABLES: Ranking = {
  slug: "mejores-cables-de-carga-tipo-2",
  titulo: "Los mejores cables de carga Tipo 2 para coche eléctrico",
  h1: "Los mejores cables de carga Tipo 2",
  descripcion: "Cables Tipo 2 a Tipo 2 y cargadores portátiles para coche eléctrico: potencia, fases, longitud y certificados, con precio de Amazon.es y cuál elegir.",
  resumen: "Potencia, fases, longitud y certificados.",
  grupo: "Carga y energía",
  filtro: { categoria: "carga", excluir: "wallbox|de pared|bolsa|soporte" },
  respuesta: "Elige la potencia de tu cargador de a bordo (7,4 kW monofásico o 11 kW trifásico en la mayoría) y 5 metros de cable; uno de 22 kW sirve en cualquier punto, pero tu coche no cargará más rápido.",
  intro: [
    "El cable Tipo 2 es el que usas en los puntos de carga públicos en corriente alterna que no llevan manguera propia. Muchos coches lo traen de serie, pero no todos, y tener uno de 5 o más metros evita problemas para llegar al conector.",
    "Tu coche carga como mucho a lo que admite su cargador de a bordo. Un cable de más potencia no acelera la carga, pero tampoco hace daño y te sirve si cambias de coche.",
  ],
  datos: [
    { etiqueta: "Potencia", re: "(\\d+(?:[.,]\\d)?)\\s?kw", formato: kw },
    { etiqueta: "Fases", re: "(trif[aá]sic|monof[aá]sic|1 fase)", formato: (v) => (/trif/i.test(v) ? "Trifásico" : "Monofásico") },
    { etiqueta: "Longitud", re: "(\\d+(?:[.,]\\d)?)\\s?(?:m\\b|metros)", formato: (v) => `${v} m` },
    { etiqueta: "Certificado", re: "\\b(t[uü]v|ce|iec)\\b" },
  ],
  pros: [
    { re: "22\\s?kw", texto: "22 kW trifásico: vale para cualquier punto de carga en alterna." },
    { re: "\\bt[uü]v\\b", texto: "Certificación TÜV según la ficha." },
    { re: "ip\\s?(5[5-9]|6\\d)", texto: "Protección contra agua y polvo (IP) anunciada." },
    { re: "bolsa", texto: "Incluye bolsa de transporte." },
    { re: "(?<![\\d.,-])(6|7|8|10)\\s?(m\\b|metros)", texto: "Cable largo: llega aunque el punto esté lejos." },
    { re: "ajustable|6-16\\s?a", texto: "Permite ajustar los amperios (útil en enchufe doméstico)." },
  ],
  contras: [
    { re: "schuko", texto: "Es un cargador para enchufe doméstico: carga lenta y la instalación debe estar en buen estado." },
    { re: "monof[aá]sic|1 fase|7[.,]4\\s?kw", texto: "Monofásico: en un coche con cargador trifásico cargará más despacio que con un cable trifásico." },
  ],
  faltas: [{ re: "t[uü]v|ce\\b|iec", texto: "La ficha no detalla certificados." }],
  casos: [
    { caso: "Cargar en casa en un enchufe normal", re: "schuko", porque: "Se enchufa a una toma doméstica." },
    { caso: "Coche con cargador monofásico", re: "monof[aá]sic|7[.,]4\\s?kw", porque: "Monofásico de 32 A: lo que aprovecha la mayoría de compactos." },
    { caso: "Puntos de carga lejos de la plaza", re: "(?<![\\d.,-])(6|7|8|10)\\s?(m\\b|metros)", porque: "Cable de 6 metros o más, según la ficha." },
  ],
  queMirar: [
    "Conector: Tipo 2 en ambos extremos para los puntos públicos de Europa.",
    "Potencia y fases: mira el cargador de a bordo de tu coche (kW y si es trifásico).",
    "Longitud: 5 m es lo habitual; 7-10 m si aparcas lejos del poste.",
    "Certificados (TÜV, CE) y grosor del cable: aguantan mejor el uso diario.",
    "Bolsa o soporte para guardarlo: un cable de carga ocupa y se ensucia.",
  ],
  errores: [
    "Pagar un 22 kW pensando que cargará más rápido en un coche que admite 7,4 kW.",
    "Usar alargadores con cargadores de enchufe doméstico.",
    "Dejar el cable suelto en el maletero: el conector se golpea y se ensucia.",
  ],
  preguntas: [
    { pregunta: "¿Qué cable necesita mi coche eléctrico?", respuesta: "Para la carga en alterna en Europa, Tipo 2 a Tipo 2. La potencia útil la marca el cargador de a bordo de tu coche: consulta la ficha técnica del modelo." },
    { pregunta: "¿Un cable de 22 kW sirve en un coche de 11 kW?", respuesta: "Sí. El coche cargará a 11 kW como máximo; el cable solo marca el límite superior." },
    { pregunta: "¿Puedo cargar en un enchufe de casa?", respuesta: "Con un cargador portátil de enchufe doméstico (Schuko), sí, pero despacio. La instalación debe estar en buen estado; ante la duda, que la revise un electricista." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "cables-tipo-2",
};

const DASHCAMS: Ranking = {
  slug: "mejores-dashcam-para-coche",
  titulo: "Las mejores dashcam para coche (cámaras de salpicadero)",
  h1: "Las mejores dashcam para coche",
  descripcion: "Cámaras de salpicadero para coche: resolución, cámara trasera, GPS, WiFi y modo aparcamiento, con el precio de hoy en Amazon.es y cuál elegir.",
  resumen: "Resolución, cámara trasera, GPS y modo aparcamiento.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "camaras" },
  respuesta: "Con 2K o 4K delante ya se leen matrículas; añade cámara trasera si conduces mucho en ciudad y modo aparcamiento solo si vas a conectarla a la caja de fusibles.",
  intro: [
    "Una dashcam graba en bucle lo que pasa delante (y a veces detrás) del coche. Si hay un golpe, el sensor G guarda ese clip para que no se borre.",
    "En un eléctrico, el modo aparcamiento tiene un matiz: para grabar con el coche apagado necesita alimentación continua, y eso consume de la batería de 12 V. Revisa cómo lo gestiona tu modelo.",
  ],
  datos: [
    { etiqueta: "Resolución", re: "(4k\\s?\\+\\s?\\d?k|4k\\s?\\+\\s?1080p|4k|2160p|2[.,]5k|1440p|1080p)" },
    { etiqueta: "Trasera", re: "trasera|doble|dual|delantera y trasera" },
    { etiqueta: "GPS", re: "gps" },
    { etiqueta: "Tarjeta incluida", re: "(\\d+\\s?gb)" },
  ],
  pros: [
    { re: "(4k|2160p)", texto: "Grabación 4K delante, según la ficha." },
    { re: "delantera y trasera|doble|dual", texto: "Graba delante y detrás." },
    { re: "gps", texto: "GPS: guarda velocidad y posición en el vídeo." },
    { re: "starvis", texto: "Sensor STARVIS para grabar mejor de noche." },
    { re: "aparcamiento|parking", texto: "Modo aparcamiento (con alimentación continua)." },
    { re: "wi-?fi", texto: "WiFi para bajar los vídeos al móvil." },
    { re: "(\\d+\\s?gb)", texto: "Incluye tarjeta de $1." },
  ],
  contras: [{ re: "aparcamiento|parking", texto: "El modo aparcamiento necesita kit a la caja de fusibles (no siempre incluido)." }],
  faltas: [{ re: "\\d+\\s?gb", texto: "No consta tarjeta de memoria incluida." }],
  casos: [
    { caso: "Taxi, VTC o mucha ciudad", re: "delantera y trasera|doble|dual", porque: "Graba también lo que pasa detrás." },
    { caso: "Discreta, sin pantalla", re: "mini|discreta", porque: "Formato pequeño que se esconde tras el retrovisor." },
  ],
  queMirar: [
    "Resolución real del sensor (2K o 4K) y si graba bien de noche.",
    "Cámara trasera: útil en ciudad y para golpes por alcance.",
    "Alimentación: cable al mechero o kit a fusibles para el modo aparcamiento.",
    "Tarjeta microSD de resistencia alta (High Endurance): las normales fallan antes.",
    "App y WiFi para descargar vídeos sin sacar la tarjeta.",
  ],
  errores: [
    "Colocarla donde tapa el campo de visión del conductor.",
    "No formatear la tarjeta de vez en cuando.",
    "Pasar el cable por la zona del airbag de cortina.",
  ],
  preguntas: [
    { pregunta: "¿Es legal llevar una dashcam en España?", respuesta: "Llevarla y grabar para uso privado sí. Publicar vídeos con personas o matrículas reconocibles puede chocar con la protección de datos. Como prueba en un accidente, lo valora el juez o la aseguradora." },
    { pregunta: "¿Gasta batería del coche eléctrico?", respuesta: "Mientras conduces, casi nada. En modo aparcamiento sí consume de la batería de 12 V; por eso los kits de fusibles cortan la alimentación por debajo de cierto voltaje." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "camaras-coche",
};

const SOPORTES: Ranking = {
  slug: "mejores-soportes-de-movil-para-coche",
  titulo: "Los mejores soportes de móvil para coche",
  h1: "Los mejores soportes de móvil para coche",
  descripcion: "Soportes de móvil para coche eléctrico: rejilla, ventosa o MagSafe, con el precio de Amazon.es y cuál encaja mejor en tu coche.",
  resumen: "Rejilla, ventosa o MagSafe: cuál encaja en tu coche.",
  grupo: "Interior",
  filtro: { categoria: "soportes" },
  respuesta: "Si tu coche tiene rejillas horizontales firmes, un soporte de gancho metálico es lo más estable; si son finas o verticales, mejor ventosa en el salpicadero o MagSafe.",
  intro: [
    "Muchos eléctricos actuales tienen salidas de aire muy finas o integradas en una franja, y no todos los soportes de rejilla agarran bien. Antes de elegir, mira dónde quieres el móvil y qué superficie tienes.",
    "Si usas el móvil con Android Auto o CarPlay inalámbrico, el soporte sirve sobre todo para tener a mano la navegación del móvil o cargarlo con MagSafe.",
  ],
  datos: [
    { etiqueta: "Fijación", re: "(gancho|rejilla|ventosa|salpicadero|parabrisas)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() },
    { etiqueta: "MagSafe / imán", re: "magsafe|magn[eé]tic|im[aá]n" },
    { etiqueta: "Rotación 360°", re: "360" },
    { etiqueta: "Pantallas", re: "(\\d[.,]?\\d?\\s?a\\s?\\d[.,]?\\d?\\s?pulgadas)" },
  ],
  pros: [
    { re: "gancho met[aá]lico|gancho", texto: "Gancho metálico que se engancha detrás de la rejilla: más firme que una pinza." },
    { re: "ventosa", texto: "Ventosa: vale para salpicadero o parabrisas si no tienes rejillas útiles." },
    { re: "magsafe|magn[eé]tic|im[aá]n", texto: "Magnético: pones y quitas el móvil con una mano." },
    { re: "360", texto: "Gira 360° para ponerlo en vertical u horizontal." },
    { re: "telesc[oó]pic|brazo", texto: "Brazo extensible para acercarlo." },
    { re: "funda", texto: "Admite el móvil con funda, según la ficha." },
  ],
  contras: [
    { re: "magsafe|magn[eé]tic", texto: "Si tu móvil no es MagSafe, necesitarás pegar una placa metálica." },
    { re: "ventosa", texto: "Las ventosas pueden soltarse con mucho calor o en superficies rugosas." },
  ],
  casos: [
    { caso: "iPhone con MagSafe", re: "magsafe", porque: "Encaja con el imán del iPhone sin placas." },
    { caso: "Rejillas finas o sin rejillas", re: "ventosa", porque: "No depende de las salidas de aire." },
  ],
  queMirar: [
    "Dónde lo vas a poner: rejilla, salpicadero o parabrisas.",
    "Si tu móvil es MagSafe o necesitas pinza.",
    "Que no tape la pantalla del coche ni la cámara del retrovisor.",
    "Tamaño y peso del móvil con funda.",
  ],
  errores: [
    "Ponerlo en una rejilla que no aguanta el peso: vibra y acaba cayendo.",
    "Colocarlo donde se abre el airbag.",
    "Usar ventosa sobre salpicaderos con textura: no hace vacío.",
  ],
  preguntas: [
    { pregunta: "¿Es legal usar un soporte de móvil en el coche?", respuesta: "Sí, siempre que no tapes el campo de visión y no manipules el móvil conduciendo. Usarlo en la mano es lo que se sanciona." },
    { pregunta: "¿Los imanes dañan el móvil?", respuesta: "Los móviles actuales no se dañan por los imanes de estos soportes. Lo que sí puede afectar es el calor si lo dejas al sol cargando." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "soportes-movil",
};

const CARGADORES_USB: Ranking = {
  slug: "mejores-cargadores-usb-c-para-coche",
  titulo: "Los mejores cargadores USB-C de mechero para coche",
  h1: "Los mejores cargadores USB-C para coche",
  descripcion: "Cargadores de mechero USB-C para coche: potencia total, puertos, carga rápida PD y cable incluido, con precio de Amazon.es y cuál elegir.",
  resumen: "Potencia, puertos y carga rápida PD.",
  grupo: "Carga y energía",
  filtro: { categoria: "cargadores-usb" },
  respuesta: "Para un móvil, 20-30 W por USB-C con Power Delivery bastan; si cargas portátil o tablet, busca 60 W o más en un solo puerto.",
  intro: [
    "Muchos eléctricos traen USB-C, pero a menudo de poca potencia. Un cargador de mechero (toma de 12 V) añade carga rápida para móvil, tablet o incluso portátil.",
    "Fíjate en que la potencia que anuncia suele ser el total: al cargar dos aparatos a la vez se reparte entre los puertos.",
  ],
  datos: [
    { etiqueta: "Potencia", re: "(\\d{2,3})\\s?w\\b", formato: (v) => `${v} W` },
    { etiqueta: "Puertos", re: "(\\d)\\s?puertos" },
    { etiqueta: "Cable incluido", re: "cable|retr[aá]ctil" },
    { etiqueta: "PD / carga rápida", re: "\\bpd\\b|power delivery|carga r[aá]pida" },
  ],
  pros: [
    { re: "(\\d{3})\\s?w\\b", texto: "$1 W en total: da para cargar un portátil." },
    { re: "\\bpd\\b|power delivery", texto: "USB-C Power Delivery para carga rápida." },
    { re: "retr[aá]ctil", texto: "Cable retráctil: no se enreda." },
    { re: "metal|aluminio", texto: "Cuerpo metálico, según la ficha." },
    { re: "12\\s?/\\s?24\\s?v|24\\s?v", texto: "Funciona a 12 V y 24 V." },
    { re: "pack|2 unidades", texto: "Pack de dos unidades." },
  ],
  faltas: [{ re: "\\d{2,3}\\s?w", texto: "No consta la potencia por puerto." }],
  casos: [
    { caso: "Cargar un portátil", re: "(9\\d|1\\d\\d)\\s?w", porque: "La potencia más alta de la lista." },
    { caso: "Sin cables sueltos", re: "retr[aá]ctil|con cable", porque: "Lleva el cable integrado." },
  ],
  queMirar: ["Potencia por puerto USB-C (no solo la total).", "Número de puertos y tipo (USB-C y USB-A).", "Que quepa en el hueco de la toma de 12 V.", "Si el cable va incluido o integrado."],
  errores: ["Comprar por la cifra total pensando que cada puerto da eso.", "Usar cables malos: limitan la carga rápida.", "Dejarlo en una toma que siempre tiene corriente con el coche aparcado."],
  preguntas: [
    { pregunta: "¿La toma de 12 V de un eléctrico funciona igual?", respuesta: "Sí, es una toma de 12 V como la de cualquier coche. Algunos modelos la dejan con corriente al bloquear el coche: compruébalo en el manual." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "cargadores-usb-coche",
};

const PARASOLES: Ranking = {
  slug: "mejores-parasoles-de-coche",
  titulo: "Los mejores parasoles para el parabrisas del coche",
  h1: "Los mejores parasoles para el parabrisas",
  descripcion: "Parasoles de paraguas, de acordeón y retráctiles para el parabrisas: medidas, tipo y precio de Amazon.es, y cuál elegir según tu coche.",
  resumen: "Paraguas, acordeón o retráctil, y las medidas.",
  grupo: "Interior",
  filtro: { categoria: "parasoles" },
  respuesta: "Mide tu parabrisas y elige un parasol de esas medidas; el de paraguas se pone más rápido, el rígido o de acordeón cubre mejor los bordes.",
  intro: [
    "En verano, un parasol reduce el calor del habitáculo y protege la pantalla central, algo que en un eléctrico con pantallas grandes se nota. Además, el coche gasta menos en enfriar al arrancar.",
    "Lo más importante son las medidas: un parasol pequeño deja pasar el sol por los lados y uno enorme no se queda en su sitio.",
  ],
  datos: [
    { etiqueta: "Medidas", re: "(\\d{2,3}\\s?[x×*]\\s?\\d{2,3})\\s?cm", formato: (v) => `${v.replace(/\s/g, "")} cm` },
    { etiqueta: "Tipo", re: "(paraguas|acorde[oó]n|retr[aá]ctil|r[ií]gido|plegable)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() },
    { etiqueta: "Protección UV", re: "uv" },
  ],
  pros: [
    { re: "paraguas", texto: "Tipo paraguas: se abre y se guarda en segundos." },
    { re: "acorde[oó]n|r[ií]gido", texto: "Rígido: cubre bien los bordes y aísla más." },
    { re: "retr[aá]ctil", texto: "Retráctil: se queda montado y se recoge solo." },
    { re: "titanio|reflect", texto: "Capa reflectante para devolver el sol." },
    { re: "volante", texto: "Incluye funda para el volante." },
    { re: "anti.?hielo|nieve", texto: "También sirve contra la escarcha en invierno." },
  ],
  contras: [{ re: "paraguas", texto: "El de paraguas puede rozar la pantalla central al abrirlo: hazlo con cuidado." }],
  faltas: [{ re: "\\d{2,3}\\s?[x×*]\\s?\\d{2,3}", texto: "La ficha no da las medidas exactas." }],
  queMirar: ["Medidas del parabrisas (ancho y alto).", "Hueco para el retrovisor y la cámara del parabrisas.", "Tipo de plegado y dónde lo guardarás.", "Material reflectante."],
  errores: ["Comprar sin medir el parabrisas.", "Abrir un paraguas metálico junto a la pantalla táctil.", "Olvidar los laterales: en verano también calientan."],
  preguntas: [
    { pregunta: "¿Sirve un parasol universal para mi eléctrico?", respuesta: "Si las medidas encajan, sí. Los SUV eléctricos suelen tener parabrisas grandes: compara con las medidas de la ficha." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "parasoles",
};

const BALIZAS: Ranking = {
  slug: "mejores-balizas-v16-conectadas",
  titulo: "Las mejores balizas V16 conectadas homologadas por la DGT",
  h1: "Las mejores balizas V16 conectadas",
  descripcion: "Balizas V16 conectadas a la DGT 3.0: años de datos incluidos, sujeción, pack de dos y precio en Amazon.es. Obligatorias desde el 1 de enero de 2026.",
  resumen: "Años de conexión incluidos, imán y packs.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "emergencia" },
  respuesta: "Desde 2026 solo valen las V16 conectadas a la DGT 3.0: compra una homologada y fíjate en hasta qué año incluye los datos; entre ellas, cambian sobre todo el precio y la sujeción.",
  intro: [
    "Desde el 1 de enero de 2026, la baliza V16 conectada sustituye a los triángulos en España. Se pone en el techo sin salir del coche y avisa a la DGT de tu posición.",
    "Todas las homologadas cumplen lo mismo en luz y conexión; lo que cambia es hasta cuándo incluye la tarjeta de datos, la sujeción (imán, ventosa) y si viene en pack de dos.",
  ],
  datos: [
    { etiqueta: "Datos hasta", re: "(?<!\\d)((?:0?[1-9]|1[0-2])/20[3-4]\\d|20[3-4]\\d)(?!\\d)" },
    { etiqueta: "Pack", re: "(pack de 2|2 unidades|pack 2)", formato: () => "2 unidades" },
    { etiqueta: "Homologada DGT", re: "homologad" },
  ],
  pros: [
    { re: "(?<!\\d)((?:0?[1-9]|1[0-2])/20[3-4]\\d|20[3-4]\\d)(?!\\d)", texto: "Conexión incluida hasta $1, según la ficha." },
    { re: "pack de 2|2 unidades|pack 2", texto: "Pack de dos: una para cada coche de casa." },
    { re: "im[aá]n|imanes", texto: "Base imantada para el techo." },
    { re: "indicador de bater", texto: "Indicador de batería." },
    { re: "lluvia|ip\\d\\d", texto: "Resistente a la lluvia, según la ficha." },
  ],
  contras: [{ re: "ventosa", texto: "En techos de cristal o aluminio, mira que la sujeción agarre." }],
  faltas: [{ re: "homologad", texto: "Comprueba en la ficha el número de homologación." }],
  queMirar: ["Que sea V16 conectada y homologada (DGT 3.0).", "Hasta qué año incluye la conexión de datos.", "Sujeción: imán o adaptador si tu techo no es de acero.", "Tipo de pila y si se puede cambiar."],
  errores: ["Comprar una V16 sin conexión: desde 2026 no vale.", "Guardarla en el maletero: debe ir a mano.", "No revisar la pila de vez en cuando."],
  preguntas: [
    { pregunta: "¿Es obligatoria la baliza V16?", respuesta: "Sí, desde el 1 de enero de 2026 la baliza V16 conectada es el dispositivo obligatorio de preseñalización en España en lugar de los triángulos." },
    { pregunta: "¿Funciona en un techo de cristal o aluminio?", respuesta: "El imán no agarra en cristal ni aluminio. Algunas traen ventosa o adaptador; si tu coche tiene techo panorámico, mira esa opción." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "balizas-v16",
};

const MALETERO: Ranking = {
  slug: "mejores-organizadores-de-maletero",
  titulo: "Los mejores organizadores de maletero para coche eléctrico",
  h1: "Los mejores organizadores de maletero",
  descripcion: "Organizadores plegables y bolsas para el maletero del coche eléctrico: litros, compartimentos y tapa, con precio de Amazon.es.",
  resumen: "Litros, compartimentos y tapa.",
  grupo: "Interior",
  filtro: { categoria: "maletero", buscar: "organizador|plegable|caja|bolsa" },
  respuesta: "Para un compacto eléctrico, un organizador plegable de 40-60 L con tapa guarda el cable de carga, el inflador y la baliza sin que vayan sueltos.",
  intro: ["En un eléctrico el maletero suele llevar cable de carga, inflador y algo de compra. Un organizador evita que todo ruede en cada curva y se pliega cuando necesitas el hueco."],
  datos: [
    { etiqueta: "Capacidad", re: "(\\d{2,3})\\s?l\\b", formato: (v) => `${v} L` },
    { etiqueta: "Plegable", re: "plegable" },
    { etiqueta: "Tapa", re: "tapa" },
  ],
  pros: [
    { re: "(\\d{2,3})\\s?l\\b", texto: "Capacidad de $1 litros." },
    { re: "plegable", texto: "Se pliega cuando no lo usas." },
    { re: "tapa", texto: "Con tapa: lo de dentro no se ve ni se cae." },
    { re: "antideslizante|velcro", texto: "Base antideslizante o con velcro." },
    { re: "imperme", texto: "Impermeable, según la ficha." },
  ],
  queMirar: ["Medidas frente al hueco de tu maletero.", "Rígido o plegable.", "Asas para sacarlo entero.", "Base que no se mueva."],
  errores: ["Comprarlo más alto que la bandeja del maletero.", "Meter el cable de carga mojado sin bolsa."],
  preguntas: [PROBADO, AFILIADO],
  comparativa: "maletero",
};

// ─────────────────────────── Por modelo ───────────────────────────

const MODELOS: { id: IdModelo; nombre: string }[] = [
  { id: "kia-ev3", nombre: "Kia EV3" },
  { id: "byd-dolphin-surf", nombre: "BYD Dolphin Surf" },
  { id: "leapmotor-b10", nombre: "Leapmotor B10" },
  { id: "renault-5-e-tech", nombre: "Renault 5 E-Tech" },
  { id: "byd-atto-2", nombre: "BYD Atto 2" },
];

const PROS_ALFOMBRILLAS = [
  { re: "\\btpe\\b", texto: "De TPE: no huele y se lava con agua." },
  { re: "3d|bordes altos|borde elevado", texto: "Bordes altos que retienen agua y barro." },
  { re: "maletero", texto: "El juego incluye el maletero, según la ficha." },
  { re: "antidesliz", texto: "Base antideslizante." },
  { re: "todo (tipo de )?clima|impermeab", texto: "Para todo tipo de clima." },
  { re: "(\\d)\\s?piezas", texto: "Juego de $1 piezas." },
];

function alfombrillasDe(m: { id: IdModelo; nombre: string }): Ranking {
  return {
    slug: `mejores-alfombrillas-${m.id}`,
    titulo: `Las mejores alfombrillas para el ${m.nombre}`,
    h1: `Las mejores alfombrillas para el ${m.nombre}`,
    descripcion: `Alfombrillas a medida para el ${m.nombre}: material, piezas incluidas, maletero y precio de Amazon.es. Cuál elegir según tu caso.`,
    resumen: `Juegos a medida del ${m.nombre}: material y piezas.`,
    grupo: "Por modelo",
    filtro: { categoria: ["alfombrillas"], modelo: m.id, soloModelo: true, excluir: "reposabrazos|caja|organizador" },
    n: 7,
    respuesta: `Para el ${m.nombre}, un juego de TPE con bordes altos protege mejor que la moqueta de serie; si llevas el maletero lleno a menudo, elige uno que incluya también la bandeja del maletero.`,
    intro: [
      `Las alfombrillas a medida del ${m.nombre} encajan con los anclajes del suelo y cubren mejor que las universales. Lo que cambia entre unas y otras es el material, la altura del borde y si incluyen el maletero.`,
      "Antes de comprar, revisa en la ficha los años del modelo y si es para la versión eléctrica: algunos fabricantes venden juegos distintos para la versión híbrida.",
    ],
    datos: [
      { etiqueta: "Material", re: "(tpe|goma|caucho|cuero|moqueta|xpe)", formato: (v) => v.toUpperCase() },
      { etiqueta: "Piezas", re: "(\\d)\\s?piezas" },
      { etiqueta: "Incluye maletero", re: "maletero" },
    ],
    pros: PROS_ALFOMBRILLAS,
    faltas: [{ re: "20\\d\\d", texto: "La ficha no indica los años del modelo: confírmalos con el vendedor." }],
    casos: [{ caso: "Lluvia, nieve o playa", re: "tpe|3d|bordes", porque: "TPE con bordes: retiene el agua y la arena." }],
    queMirar: ["Que nombre tu modelo y años.", "Qué piezas incluye (delanteras, traseras, maletero).", "Material: TPE o goma para el día a día.", "Anclajes compatibles con los del coche."],
    errores: ["Poner una alfombrilla universal que se desplaza bajo los pedales.", "Montar la nueva encima de la de serie.", "Comprar sin comprobar si es para la versión eléctrica."],
    preguntas: [
      { pregunta: `¿Las alfombrillas del ${m.nombre} valen para todos los años?`, respuesta: "Depende de si el fabricante cambió el suelo. Mira en la ficha los años que indica el vendedor y, si dudas, pregúntale antes de comprar." },
      PROBADO,
      AFILIADO,
    ],
    comparativa: "alfombrillas",
  };
}

function accesoriosDe(m: { id: IdModelo; nombre: string }): Ranking {
  return {
    slug: `mejores-accesorios-${m.id}`,
    titulo: `Los mejores accesorios para el ${m.nombre}`,
    h1: `Los mejores accesorios para el ${m.nombre}`,
    descripcion: `Los accesorios a medida más útiles para el ${m.nombre}: alfombrillas, maletero, consola y pantalla, con el precio de hoy en Amazon.es.`,
    resumen: `Lo más útil a medida del ${m.nombre}.`,
    grupo: "Por modelo",
    filtro: { modelo: m.id, soloModelo: true },
    n: 7,
    respuesta: `Si acabas de estrenar el ${m.nombre}, empieza por unas alfombrillas a medida y una bandeja de maletero; después, lo que más se usa es un organizador de consola y un protector para la pantalla.`,
    intro: [`Esta lista reúne los accesorios del catálogo hechos para el ${m.nombre}, ordenados por lo que anuncia cada ficha y el precio de hoy. Lo universal (cable, baliza, inflador) está en sus propias listas.`],
    datos: [
      { etiqueta: "Tipo", re: "(alfombrill\\w*|bandeja\\w*|organizador\\w*|protector\\w*|consola|maletero)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() },
      { etiqueta: "Material", re: "(tpe|goma|cuero|cristal templado|xpe)", formato: (v) => v.toUpperCase() },
    ],
    pros: [
      ...PROS_ALFOMBRILLAS,
      { re: "cristal templado|9h", texto: "Cristal templado para la pantalla." },
      { re: "consola|reposabrazos", texto: "Aprovecha el hueco de la consola." },
    ],
    queMirar: ["Que la ficha nombre tu modelo y años.", "Si es para la versión eléctrica.", "Qué incluye exactamente."],
    errores: ["Comprar todo de golpe antes de saber qué echas de menos.", "No revisar la compatibilidad de años."],
    preguntas: [PROBADO, AFILIADO],
  };
}

// ─────────────────────────── Por precio ───────────────────────────

const PROS_GENERICOS = [
  ...ASPIRADORES.pros.slice(0, 2),
  ...INFLADORES.pros.slice(0, 1),
  ...BALIZAS.pros.slice(0, 1),
  ...SOPORTES.pros.slice(0, 3),
  ...CARGADORES_USB.pros.slice(0, 2),
];

const MENOS_DE_20: Ranking = {
  slug: "mejores-accesorios-coche-electrico-menos-de-20-euros",
  titulo: "Los mejores accesorios para coche eléctrico por menos de 20 €",
  h1: "Accesorios para tu eléctrico por menos de 20 €",
  descripcion: "Los accesorios más útiles para un coche eléctrico que cuestan menos de 20 € en Amazon.es hoy: baliza V16, soportes, cargadores y más.",
  resumen: "Lo más útil que cuesta menos de 20 €.",
  grupo: "Por precio",
  filtro: { maxEuros: 20, categoria: ["emergencia", "soportes", "cargadores-usb", "infladores", "aspiradores", "parasoles"] },
  n: 10,
  respuesta: "Con 20 € cubres lo obligatorio (la baliza V16 conectada) o un cargador USB-C rápido; un soporte de móvil cuesta aún menos.",
  intro: ["No todo lo útil es caro. Esta lista junta los accesorios universales que hoy cuestan menos de 20 € en Amazon.es, ordenados por lo que anuncia su ficha."],
  datos: [{ etiqueta: "Tipo", re: "(baliza|soporte|cargador|inflador|compresor|aspirador|parasol)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() }],
  pros: PROS_GENERICOS,
  queMirar: ["Que sea compatible con tu coche (toma, rejillas, techo).", "La baliza: homologada y conectada.", "El precio de hoy: estos productos suben y bajan a menudo."],
  errores: ["Ahorrar en la baliza V16 comprando una no conectada.", "Comprar cargadores sin potencia por puerto."],
  preguntas: [PROBADO, AFILIADO],
};

const MENOS_DE_50: Ranking = {
  ...MENOS_DE_20,
  slug: "mejores-accesorios-coche-electrico-menos-de-50-euros",
  titulo: "Los mejores accesorios para coche eléctrico por menos de 50 €",
  h1: "Accesorios para tu eléctrico por menos de 50 €",
  descripcion: "Accesorios útiles para coche eléctrico por menos de 50 € en Amazon.es: inflador, aspirador, dashcam, baliza V16 y más, con el precio de hoy.",
  resumen: "Inflador, aspirador, dashcam y más por menos de 50 €.",
  filtro: { maxEuros: 50, categoria: ["emergencia", "soportes", "cargadores-usb", "infladores", "aspiradores", "parasoles", "camaras"] },
  respuesta: "Con 50 € puedes llevar un inflador con parada automática y la baliza V16, o un aspirador sin cable; una dashcam 2K también entra en el presupuesto.",
  pros: [...PROS_GENERICOS, ...DASHCAMS.pros.slice(0, 2)],
  datos: [{ etiqueta: "Tipo", re: "(baliza|soporte|cargador|inflador|compresor|aspirador|parasol|dashcam|c[aá]mara)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() }],
};

const DASHCAM_BARATAS: Ranking = {
  ...DASHCAMS,
  slug: "mejores-dashcam-baratas",
  titulo: "Las mejores dashcam baratas (menos de 50 €)",
  h1: "Las mejores dashcam baratas",
  descripcion: "Dashcam por menos de 50 € en Amazon.es: resolución, cámara trasera y tarjeta incluida, con el precio de hoy y cuál elegir.",
  resumen: "Cámaras de coche por menos de 50 €.",
  grupo: "Por precio",
  filtro: { categoria: "camaras", maxEuros: 50 },
  respuesta: "Por menos de 50 € ya hay cámaras 2K o 4K delanteras con WiFi; si quieres trasera, mira que la ficha diga «delantera y trasera».",
};


// ─────────────────────────── Temas nuevos (15/12) ───────────────────────────

const NEVERAS: Ranking = {
  slug: "mejores-neveras-portatiles-para-coche",
  titulo: "Las mejores neveras portátiles para coche eléctrico",
  h1: "Las mejores neveras portátiles para coche",
  descripcion: "Neveras eléctricas de 12 V para el coche: litros, termoeléctrica o de compresor, toma de 230 V y precio de hoy en Amazon.es, con cuál elegir según tu viaje.",
  resumen: "Litros, compresor o termoeléctrica, 12 V y 230 V.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "neveras" },
  respuesta: "Para mantener frío lo que ya sale frío de casa basta una termoeléctrica de 20-30 L; si quieres enfriar de verdad o congelar, hace falta una de compresor, que cuesta bastante más.",
  intro: [
    "Una nevera de 12 V es de los accesorios que mejor encajan en un eléctrico: la toma del coche da corriente mientras conduces y, en muchos modelos, también con el coche parado sin el miedo a quedarte sin batería de arranque que hay en un coche de combustión.",
    "Hay dos tipos. Las termoeléctricas enfrían unos 18-20 °C por debajo de la temperatura ambiente y son baratas y silenciosas. Las de compresor funcionan como un frigorífico de casa: enfrían o congelan aunque fuera haga calor, pero pesan y cuestan más.",
  ],
  datos: [
    { etiqueta: "Capacidad", re: "(\\d{1,2})\\s?(?:l|litros)\\b", formato: (v) => `${v} L` },
    { etiqueta: "Compresor", re: "compresor" },
    { etiqueta: "Toma 230 V", re: "230\\s?v|220\\s?v|100-240\\s?v|\\bac\\b" },
    { etiqueta: "Calienta", re: "calienta|calor|calentador" },
  ],
  pros: [
    { re: "compresor", texto: "Nevera de compresor: enfría de verdad aunque haga calor y puede congelar." },
    { re: "(\\d{1,2})\\s?(?:l|litros)\\b", texto: "Capacidad de $1 L." },
    { re: "230\\s?v|220\\s?v|100-240\\s?v|\\bac\\b", texto: "Se enchufa también en casa a 230 V, para enfriarla antes de salir." },
    { re: "calienta|calor|calentador", texto: "Además de enfriar, mantiene comida caliente." },
    { re: "app|wifi|bluetooth", texto: "Se controla desde el móvil, según la ficha." },
    { re: "ruedas", texto: "Lleva ruedas y asa para moverla cargada." },
  ],
  faltas: [{ re: "\\d{1,2}\\s?(?:l|litros)\\b", texto: "La ficha no deja clara la capacidad." }],
  casos: [
    { caso: "Viajes largos en verano", re: "compresor", porque: "Es de compresor: no depende de la temperatura de fuera." },
    { caso: "Llevarla también al camping", re: "230\\s?v|220\\s?v|100-240\\s?v", porque: "Funciona a 12 V y a 230 V." },
  ],
  queMirar: [
    "Termoeléctrica o de compresor: la primera mantiene el frío; la segunda enfría y congela.",
    "Litros reales: 20-25 L dan para la comida de un día de 3-4 personas.",
    "Que funcione a 230 V para enfriarla en casa antes de salir.",
    "Medidas: mide el hueco del maletero o del suelo trasero.",
    "Consumo: en un eléctrico apenas se nota en la autonomía, pero compruébalo en la ficha.",
  ],
  errores: [
    "Meter la comida a temperatura ambiente en una termoeléctrica y esperar que la enfríe como un frigorífico.",
    "Taparle las rejillas de ventilación con equipaje: pierde mucha capacidad de enfriar.",
    "Dejarla enchufada con el coche parado sin mirar si la toma de 12 V sigue dando corriente en tu modelo.",
  ],
  preguntas: [
    { pregunta: "¿Gasta mucha batería del coche eléctrico?", respuesta: "Poco: una nevera de 12 V suele consumir entre 40 y 60 W, frente a los miles de vatios que usa el motor. Lo que sí conviene saber es si tu coche mantiene la toma de 12 V activa con el coche apagado." },
    { pregunta: "¿Qué diferencia hay entre termoeléctrica y de compresor?", respuesta: "La termoeléctrica enfría unos grados por debajo del ambiente y es barata. La de compresor funciona como un frigorífico: alcanza la temperatura que marques, incluso bajo cero, pero cuesta y pesa más." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "neveras-coche",
};

const FUNDAS: Ranking = {
  slug: "mejores-fundas-de-asiento-para-coche",
  titulo: "Las mejores fundas de asiento universales para coche",
  h1: "Las mejores fundas de asiento universales",
  descripcion: "Fundas de asiento universales para coche eléctrico: material, juego completo o delanteras y compatibilidad con airbag lateral, con precio de Amazon.es.",
  resumen: "Material, juego completo y airbag lateral.",
  grupo: "Interior",
  filtro: { categoria: "fundas" },
  respuesta: "Lo primero es que la ficha diga que es compatible con airbags laterales; después elige entre juego completo o solo delanteras y el material (poliéster, más barato, o piel sintética, más fácil de limpiar).",
  intro: [
    "Las fundas protegen la tapicería de manchas, roces y desgaste, y son útiles si llevas niños, haces deporte o quieres conservar el valor del coche.",
    "Casi todos los eléctricos llevan airbag lateral en el respaldo de los asientos delanteros. Una funda que no tenga las costuras preparadas puede impedir que se despliegue bien, así que es lo primero que hay que comprobar.",
  ],
  datos: [
    { etiqueta: "Airbag lateral", re: "airbag" },
    { etiqueta: "Juego", re: "(juego completo|delanteros y traseros|delantero|2 \\+ 1|1 \\+ 2)", formato: (v) => v.toLowerCase() },
    { etiqueta: "Material", re: "(piel sint[eé]tica|cuero|poli[eé]ster|malla|neopreno)", formato: (v) => v.toLowerCase() },
  ],
  pros: [
    { re: "airbag", texto: "La ficha dice que es compatible con airbag lateral." },
    { re: "juego completo|delanteros y traseros", texto: "Juego completo: delanteros y traseros." },
    { re: "piel sint[eé]tica|cuero", texto: "Piel sintética: se limpia con un paño." },
    { re: "transpirable|malla", texto: "Tejido transpirable, menos calor en verano." },
    { re: "impermeable", texto: "Impermeable, según la ficha." },
  ],
  contras: [{ re: "furgoneta|cami[oó]n", texto: "Pensada también para furgonetas: revisa que el ajuste valga para tu asiento." }],
  faltas: [{ re: "airbag", texto: "La ficha no menciona compatibilidad con airbag lateral." }],
  casos: [
    { caso: "Niños pequeños", re: "piel sint[eé]tica|impermeable", porque: "Material fácil de limpiar." },
    { caso: "Cubrir todo el coche", re: "juego completo|delanteros y traseros", porque: "Incluye delanteros y traseros." },
  ],
  queMirar: [
    "Compatibilidad con airbag lateral: imprescindible si tu coche lo tiene en el asiento.",
    "Si incluye traseros y si el respaldo trasero se puede abatir con la funda puesta.",
    "Material: poliéster (barato), malla (fresco) o piel sintética (fácil de limpiar).",
    "Ajuste universal: no quedará como una funda a medida, pero mira las medidas.",
    "Huecos para reposacabezas y anclajes Isofix si llevas sillas infantiles.",
  ],
  errores: [
    "Poner una funda sin costura para el airbag en un asiento que lo lleva.",
    "Tapar los anclajes Isofix y no poder fijar bien la silla del niño.",
    "Esperar un ajuste perfecto de una funda universal.",
  ],
  preguntas: [
    { pregunta: "¿Las fundas afectan al airbag?", respuesta: "Pueden, si el asiento lleva airbag lateral y la funda no tiene la costura que se rompe al desplegarse. Elige una que diga en la ficha que es compatible con airbags laterales." },
    { pregunta: "¿Valen para mi coche?", respuesta: "Las universales se adaptan a la mayoría de asientos de turismo, pero no a todos. Mira las medidas y si el asiento tiene reposacabezas integrado, que es lo que más problemas da." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "fundas-asiento",
};

const MASCOTAS: Ranking = {
  slug: "mejores-fundas-para-perro-coche",
  titulo: "Las mejores fundas de coche para perro",
  h1: "Las mejores fundas de coche para perros",
  descripcion: "Fundas y protectores de asiento trasero para viajar con perro: impermeables, con ventana de malla y protección lateral, con precio de Amazon.es hoy.",
  resumen: "Impermeables, con ventana y protección lateral.",
  grupo: "Interior",
  filtro: { categoria: "mascotas" },
  respuesta: "Para un perro mediano o grande, busca una funda tipo hamaca impermeable con protección lateral y ventana de malla; si el perro es pequeño, una funda plana barata suele bastar.",
  intro: [
    "Pelos, barro y uñas son lo que más estropea la tapicería trasera. Una funda para perro protege el asiento y, si es tipo hamaca, impide que el perro se caiga al hueco de los pies al frenar.",
    "Recuerda que la funda no sustituye a la sujeción: el perro debe ir atado con un arnés al cinturón o en un transportín, como exige la DGT para que no moleste al conductor.",
  ],
  datos: [
    { etiqueta: "Medidas", re: "(\\d{2,3}\\s?x\\s?\\d{2,3})\\s?(?:x\\s?\\d+\\s?)?cm", formato: (v) => `${v} cm` },
    { etiqueta: "Impermeable", re: "impermeable" },
    { etiqueta: "Ventana de malla", re: "ventana|malla" },
    { etiqueta: "Protección lateral", re: "lateral" },
  ],
  pros: [
    { re: "impermeable", texto: "Impermeable, según la ficha." },
    { re: "ventana|malla", texto: "Ventana de malla para que el perro vea y el aire circule." },
    { re: "lateral", texto: "Protege también los laterales de las puertas." },
    { re: "base r[ií]gida|soporta", texto: "Base rígida: el perro no se hunde en el hueco." },
    { re: "antidesliz", texto: "Antideslizante, para que no se mueva al frenar." },
    { re: "cintur[oó]n", texto: "Incluye cinturón de seguridad para el perro." },
  ],
  faltas: [{ re: "impermeable", texto: "La ficha no dice que sea impermeable." }],
  casos: [
    { caso: "Perro grande o inquieto", re: "base r[ií]gida|lateral", porque: "Base rígida o protección lateral." },
    { caso: "Salidas al campo y la playa", re: "impermeable", porque: "Impermeable para el barro y el agua." },
  ],
  queMirar: [
    "Impermeable de verdad, no solo «resistente al agua».",
    "Tipo hamaca con protección lateral para perros grandes.",
    "Ranuras para pasar los cinturones y anclar el arnés.",
    "Que se pueda lavar a máquina o con manguera.",
    "Medidas: compara con el ancho de tu asiento trasero.",
  ],
  errores: [
    "Usar la funda como sustituto del arnés o el transportín.",
    "Comprar una funda plana para un perro que se baja al hueco de los pies.",
    "Dejar al perro suelto en el coche: además de peligroso, puede costar una multa.",
  ],
  preguntas: [
    { pregunta: "¿Cómo debe ir el perro en el coche según la DGT?", respuesta: "Sujeto de forma que no pueda molestar al conductor: con arnés enganchado al cinturón, en transportín o detrás de una rejilla separadora. La funda protege el asiento, pero no lo sujeta." },
    { pregunta: "¿Hamaca o funda plana?", respuesta: "La hamaca se engancha a los reposacabezas delanteros y traseros y cierra el hueco de los pies, así que es mejor para perros grandes. La plana solo cubre el asiento y basta para perros pequeños y tranquilos." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "fundas-perro",
};

const ORGANIZADORES: Ranking = {
  slug: "mejores-organizadores-de-asiento-coche",
  titulo: "Los mejores organizadores de asiento para coche",
  h1: "Los mejores organizadores de asiento trasero",
  descripcion: "Organizadores para el respaldo del asiento: bolsillos, hueco para tablet, mesa plegable y protección contra patadas, con precio de Amazon.es hoy.",
  resumen: "Bolsillos, tablet, mesa plegable y antipatadas.",
  grupo: "Interior",
  filtro: { categoria: "asiento" },
  respuesta: "Si viajas con niños, elige uno impermeable con bolsillo transparente para la tablet; la mesa plegable es un extra útil en viajes largos.",
  intro: [
    "Un organizador en el respaldo del asiento delantero recoge juguetes, botellas y cables, y de paso protege la tapicería de las patadas de los niños.",
    "Son baratos y se colocan en un minuto con correas al reposacabezas y al asiento. Lo que los diferencia es el número de bolsillos, si son impermeables y si caben tablets grandes.",
  ],
  datos: [
    { etiqueta: "Tablet", re: "tablet|tableta" },
    { etiqueta: "Mesa plegable", re: "mesa" },
    { etiqueta: "Impermeable", re: "impermeable|resistente al agua" },
  ],
  pros: [
    { re: "tablet|tableta", texto: "Bolsillo para tablet, para ver vídeos en el viaje." },
    { re: "mesa", texto: "Mesa plegable para comer o dibujar." },
    { re: "impermeable|resistente al agua", texto: "Impermeable y fácil de limpiar." },
    { re: "(\\d+)\\s?bolsillos", texto: "$1 bolsillos." },
    { re: "patadas", texto: "Protege el respaldo de las patadas." },
  ],
  queMirar: [
    "Tamaño del bolsillo de la tablet: comprueba las pulgadas que admite.",
    "Material impermeable para derrames.",
    "Correas regulables que no se muevan al frenar.",
    "Que no tape el airbag lateral ni los mandos del asiento.",
  ],
  errores: [
    "Llenarlo de objetos pesados: en un frenazo salen despedidos.",
    "Elegir uno con bolsillo de tablet demasiado pequeño para la vuestra.",
  ],
  preguntas: [
    { pregunta: "¿Cabe una tablet de 11 pulgadas?", respuesta: "Depende del modelo: algunos lo indican en la ficha. Si no lo dice, compara las medidas del bolsillo con las de tu tablet con funda." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "organizadores-asiento",
};

const BOLSAS_CABLE: Ranking = {
  slug: "mejores-bolsas-para-cable-de-carga",
  titulo: "Las mejores bolsas para el cable de carga del coche eléctrico",
  h1: "Las mejores bolsas para guardar el cable de carga",
  descripcion: "Bolsas y organizadores para el cable de carga Tipo 2 del coche eléctrico: impermeables, rígidas o planas, con precio de Amazon.es hoy.",
  resumen: "Impermeables y para Tipo 1 y Tipo 2.",
  grupo: "Carga y energía",
  filtro: { categoria: "accesorios-carga" },
  respuesta: "Busca una bolsa impermeable con fondo antideslizante o velcro, que el cable sale a menudo mojado o con barro del poste de carga.",
  intro: [
    "El cable de carga Tipo 2 pesa, ocupa y a menudo vuelve mojado o sucio del cargador público. Una bolsa evita que manche el maletero y que ruede de un lado a otro.",
    "Son productos baratos y muy parecidos entre sí. Lo que cambia es la forma (redonda, cuadrada o plana), si cierra bien y si se sujeta al suelo del maletero.",
  ],
  datos: [
    { etiqueta: "Impermeable", re: "impermeable" },
    { etiqueta: "Medidas", re: "(\\d{2}\\s?x\\s?\\d{2}\\s?x\\s?\\d{1,2})\\s?cm", formato: (v) => `${v} cm` },
    { etiqueta: "Antideslizante", re: "antidesliz|velcro" },
  ],
  pros: [
    { re: "impermeable", texto: "Impermeable: puedes guardar el cable mojado." },
    { re: "antidesliz|velcro", texto: "Se sujeta al maletero y no se mueve." },
    { re: "2 piezas", texto: "Vienen dos bolsas." },
    { re: "cargador", texto: "Cabe también un cargador portátil, según la ficha." },
  ],
  queMirar: [
    "Que quepa tu cable: los de 7-10 m abultan bastante más que uno de 5 m.",
    "Impermeable y fácil de limpiar por dentro.",
    "Velcro o base antideslizante para el maletero.",
    "Si tu coche tiene maletero delantero, mide el hueco.",
  ],
  errores: ["Guardar el cable mojado en una bolsa que no transpira durante días.", "Comprar una demasiado justa: enrollar el cable apretado lo estropea antes."],
  preguntas: [
    { pregunta: "¿Sirve para el cargador portátil Schuko?", respuesta: "Muchas sí, si la caja de control no es muy grande. Compara las medidas de la bolsa con las de tu cargador." },
    PROBADO,
    AFILIADO,
  ],
  relacionados: ["mejores-cables-de-carga-tipo-2"],
  comparativa: "bolsas-cable-carga",
};

const ARRANCADORES: Ranking = {
  slug: "mejores-arrancadores-de-bateria",
  titulo: "Los mejores arrancadores de batería portátiles",
  h1: "Los mejores arrancadores de batería portátiles",
  descripcion: "Arrancadores de batería (jump starter) de 12 V: amperios, capacidad, pinzas inteligentes y extras como compresor o linterna, con precio de Amazon.es.",
  resumen: "Amperios, capacidad, pinzas y compresor.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "arrancadores" },
  respuesta: "Que un eléctrico tenga batería de tracción no le libra de quedarse sin la de 12 V; para eso, cualquier arrancador con pinzas inteligentes de esta lista sobra en potencia.",
  intro: [
    "Los coches eléctricos también llevan una batería de 12 V que alimenta la electrónica y el encendido. Si se descarga, el coche no arranca aunque la batería grande esté llena, y es una avería frecuente.",
    "Para reactivar esa batería no hace falta mucha potencia: los miles de amperios que anuncian estos arrancadores están pensados para motores de gasolina y diésel grandes. Lo importante es que las pinzas protejan contra la polaridad inversa y los cortocircuitos.",
  ],
  datos: [
    { etiqueta: "Pico", re: "(\\d{3,5})\\s?a\\b", formato: (v) => `${v} A` },
    { etiqueta: "Capacidad", re: "(\\d[\\d.]*\\s?mah)" },
    { etiqueta: "Compresor", re: "compresor|inflador" },
    { etiqueta: "Pantalla", re: "pantalla|lcd" },
  ],
  pros: [
    { re: "pinzas inteligentes|protecci[oó]n inteligente|antichispas", texto: "Pinzas inteligentes con protección, según la ficha." },
    { re: "compresor|inflador", texto: "Incluye compresor para inflar ruedas." },
    { re: "(\\d[\\d.]*\\s?mah)", texto: "Batería de $1, sirve también como power bank." },
    { re: "pantalla|lcd", texto: "Pantalla con la carga que le queda." },
    { re: "linterna|luz led", texto: "Linterna LED integrada." },
  ],
  queMirar: [
    "Pinzas inteligentes: protección contra polaridad inversa y cortocircuito.",
    "Que mantenga la carga meses en el maletero.",
    "Salida USB para usarlo como batería externa.",
    "Consulta en el manual de tu eléctrico dónde están los bornes para arrancar con pinzas.",
  ],
  errores: [
    "Conectar las pinzas sin mirar el manual: en muchos eléctricos hay bornes específicos bajo el capó.",
    "Dejarlo meses sin cargar: cuando lo necesites estará vacío.",
    "Pensar que sirve para cargar la batería de tracción: solo vale para la de 12 V.",
  ],
  preguntas: [
    { pregunta: "¿Un coche eléctrico puede quedarse sin batería de 12 V?", respuesta: "Sí. Es una de las averías más comunes en eléctricos: si la batería de 12 V se descarga, el coche no se enciende aunque la de tracción esté cargada." },
    { pregunta: "¿Cuántos amperios necesito?", respuesta: "Para la batería de 12 V de un eléctrico, muy pocos: cualquier arrancador de esta lista va sobrado. Las cifras altas son para motores grandes de combustión." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "arrancadores-bateria",
};

const LIMPIEZA: Ranking = {
  slug: "mejores-kits-de-limpieza-de-coche",
  titulo: "Los mejores kits de limpieza de coche",
  h1: "Los mejores kits de limpieza para el coche",
  descripcion: "Kits de limpieza interior y exterior para el coche: cepillos, microfibras, limpiasalpicaderos y productos, con precio de Amazon.es y cuál elegir.",
  resumen: "Cepillos, microfibras y productos de limpieza.",
  grupo: "Interior",
  filtro: { categoria: "limpieza" },
  respuesta: "Si ya tienes productos, un kit de cepillos y microfibras es lo más útil; si empiezas de cero, uno que incluya limpiasalpicaderos y limpiacristales sale más a cuenta.",
  intro: [
    "Los eléctricos tienen muchas superficies brillantes, pantallas grandes y plásticos negros que muestran cada huella y cada mota de polvo. Un buen kit de microfibras y cepillos suaves marca la diferencia.",
    "Las pantallas táctiles no deben limpiarse con productos agresivos ni con papel: basta una microfibra limpia, ligeramente húmeda si hace falta.",
  ],
  datos: [
    { etiqueta: "Piezas", re: "(\\d{1,2})\\s?(?:piezas|productos)", formato: (v) => v },
    { etiqueta: "Microfibra", re: "microfibra" },
    { etiqueta: "Interior y exterior", re: "interior y exterior|interiores y exteriores" },
  ],
  pros: [
    { re: "(\\d{1,2})\\s?(?:piezas|productos)", texto: "Kit de $1 piezas." },
    { re: "microfibra", texto: "Incluye paños de microfibra." },
    { re: "interior y exterior|interiores y exteriores", texto: "Sirve para dentro y fuera del coche." },
    { re: "salpicadero", texto: "Incluye limpiasalpicaderos." },
    { re: "bolsa", texto: "Viene con bolsa para guardarlo en el maletero." },
  ],
  queMirar: [
    "Qué incluye: solo herramientas o también productos.",
    "Microfibras de buena densidad para pantallas y cristales.",
    "Cepillos finos para rejillas y huecos.",
    "Productos sin silicona brillante para el salpicadero, que refleja en el parabrisas.",
  ],
  errores: [
    "Limpiar la pantalla táctil con limpiacristales o papel de cocina.",
    "Usar la misma microfibra para llantas y para el interior.",
  ],
  preguntas: [
    { pregunta: "¿Cómo limpio la pantalla del coche?", respuesta: "Con la pantalla apagada y una microfibra limpia y seca o apenas húmeda con agua. Evita alcohol, amoniaco y papel, que la rayan o dañan el tratamiento antirreflejos." },
    PROBADO,
    AFILIADO,
  ],
  relacionados: ["mejores-aspiradores-de-coche"],
  comparativa: "limpieza-coche",
};

const ANTIHIELO: Ranking = {
  slug: "mejores-protectores-parabrisas-antihielo",
  titulo: "Los mejores protectores de parabrisas antihielo",
  h1: "Los mejores protectores de parabrisas antihielo",
  descripcion: "Cubiertas de parabrisas antihielo y antiescarcha para el coche: imanes, medidas y fijación a las puertas, con precio de Amazon.es hoy.",
  resumen: "Imanes, medidas y fijación a las puertas.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "invierno" },
  respuesta: "Elige una con fijación a las puertas (solapas o clips) además de imanes, y que mida al menos lo que tu parabrisas; así no se vuela y la quitas en segundos por la mañana.",
  intro: [
    "Desempañar el parabrisas con la climatización gasta batería, aunque en un eléctrico puedes programarlo mientras está enchufado. Una cubierta antihielo evita la escarcha sin gastar nada y te ahorra rascar.",
    "En verano muchas también sirven de parasol exterior, que es más eficaz que uno interior.",
  ],
  datos: [
    { etiqueta: "Medidas", re: "(\\d{3}\\s?[x×]\\s?\\d{2,3})\\s?cm", formato: (v) => `${v} cm` },
    { etiqueta: "Imanes", re: "(\\d+)\\s?imanes", formato: (v) => `${v} imanes` },
    { etiqueta: "Reflectante", re: "reflectante" },
  ],
  pros: [
    { re: "(\\d+)\\s?imanes", texto: "Se sujeta con $1 imanes." },
    { re: "magn[eé]tic", texto: "Fijación magnética." },
    { re: "puertas|clips|correas", texto: "Se ancla también a las puertas: no se la lleva el viento." },
    { re: "reflectante", texto: "Bandas reflectantes para verla de noche." },
    { re: "verano|solar|uv", texto: "También sirve de parasol en verano." },
  ],
  queMirar: [
    "Medidas frente al tamaño de tu parabrisas (SUV y compactos varían mucho).",
    "Fijación a las puertas además de imanes.",
    "Que cubra también los limpiaparabrisas para que no se peguen.",
    "Ojo con los imanes en coches con carrocería de aluminio o plástico: no se pegan.",
  ],
  errores: [
    "Ponerla sobre el parabrisas mojado: se congela pegada.",
    "Confiar solo en los imanes en un día de viento.",
  ],
  preguntas: [
    { pregunta: "¿No es mejor preclimatizar el coche?", respuesta: "Si lo dejas enchufado, preclimatizar desde la app es muy cómodo y apenas gasta autonomía. Si duermes en la calle sin cargador, la cubierta evita gastar batería por la mañana." },
    PROBADO,
    AFILIADO,
  ],
  relacionados: ["mejores-parasoles-de-coche"],
  comparativa: "antihielo-parabrisas",
};

const MARTILLOS: Ranking = {
  slug: "mejores-martillos-de-emergencia-coche",
  titulo: "Los mejores martillos de emergencia para coche",
  h1: "Los mejores martillos rompecristales para coche",
  descripcion: "Martillos de emergencia con cortacinturones para el coche: rompecristales, soporte y packs de dos, con precio de Amazon.es hoy.",
  resumen: "Rompecristales y cortacinturones.",
  grupo: "Seguridad y viaje",
  filtro: { categoria: "seguridad" },
  respuesta: "Cualquiera de esta lista con cortacinturones sirve; lo importante es llevarlo al alcance del conductor (no en la guantera) y saber que no rompe el parabrisas ni los cristales laminados.",
  intro: [
    "Un martillo de emergencia sirve para salir del coche si las puertas no abren tras un accidente o una inundación. Cuesta menos de 10 € y suele venir en packs de dos.",
    "Muchos coches modernos llevan cristales laterales laminados, que no se rompen con un martillo. Mira en el propio cristal o en el manual cuáles son templados: son los que puedes romper.",
  ],
  datos: [
    { etiqueta: "Cortacinturones", re: "cort\\w*\\s?cintur|cintur[oó]n" },
    { etiqueta: "Pack de varios", re: "\\b[2-9]\\s?(?:piezas|martillos?)|paquete de [2-9]" },
    { etiqueta: "Soporte", re: "soporte" },
  ],
  pros: [
    { re: "cort\\w*\\s?cintur|cintur[oó]n", texto: "Lleva cortacinturones." },
    { re: "\\b[2-9]\\s?(?:piezas|martillos?)|paquete de [2-9]", texto: "Vienen varios: uno delante y otro detrás." },
    { re: "soporte", texto: "Incluye soporte para tenerlo a mano." },
  ],
  queMirar: [
    "Cortacinturones protegido para no cortarte.",
    "Un soporte para fijarlo al alcance del conductor.",
    "Saber qué ventanillas son templadas (las laminadas no se rompen).",
  ],
  errores: ["Guardarlo en la guantera o en el maletero, donde no llegas si estás atrapado.", "Intentar romper el parabrisas: es laminado y no cede."],
  preguntas: [
    { pregunta: "¿Rompe cualquier cristal del coche?", respuesta: "No. Rompe los cristales templados. El parabrisas siempre es laminado y en muchos coches también lo son las ventanillas delanteras. El manual o una marca en el propio cristal te lo dice." },
    PROBADO,
    AFILIADO,
  ],
  relacionados: ["mejores-balizas-v16-conectadas"],
  comparativa: "martillos-emergencia",
};

const LUCES: Ranking = {
  slug: "mejores-luces-led-interior-coche",
  titulo: "Las mejores luces LED de interior para coche",
  h1: "Las mejores luces LED para el interior del coche",
  descripcion: "Tiras LED ambientales, luces de lectura y bombillas LED para el interior del coche: colores, control por app y alimentación USB, con precio de Amazon.es.",
  resumen: "Ambiente RGB, lectura y bombillas LED.",
  grupo: "Interior",
  filtro: { categoria: "luces" },
  respuesta: "Para ambiente, una tira RGB por USB con app es lo más fácil de instalar; para ver mejor de noche, unas luces de lectura recargables o un kit de bombillas LED blancas.",
  intro: [
    "La luz ambiental es de lo que más se nota al entrar en un coche por la noche, y muchos eléctricos de gama media no la traen. Las tiras LED por USB se instalan en minutos y sin tocar la instalación del coche.",
    "Antes de cambiar las bombillas originales por LED, comprueba que el coche no da error de lámpara fundida: los kits que dicen «sin errores» llevan resistencia para evitarlo.",
  ],
  datos: [
    { etiqueta: "Tipo", re: "(tira|bombillas|luz de lectura|alfombra)", formato: (v) => v.toLowerCase() },
    { etiqueta: "Control", re: "(app|mando|control remoto|t[aá]ctil)", formato: (v) => v.toLowerCase() },
    { etiqueta: "USB", re: "usb" },
  ],
  pros: [
    { re: "app", texto: "Se controla con una app del móvil." },
    { re: "m[uú]sica|sonido", texto: "Cambia al ritmo de la música." },
    { re: "usb", texto: "Funciona por USB, sin tocar la instalación." },
    { re: "recargable|inal[aá]mbric", texto: "Sin cables, recargables." },
    { re: "sin errores", texto: "Bombillas que no dan error en el cuadro, según la ficha." },
  ],
  queMirar: [
    "Alimentación: USB, toma de 12 V o pilas recargables.",
    "Que la luz no refleje en el parabrisas ni deslumbre al conducir.",
    "En bombillas, el casquillo exacto (C5W, T10…) de tu coche.",
  ],
  errores: [
    "Poner luces muy intensas o parpadeantes mientras conduces.",
    "Cambiar bombillas por LED sin comprobar si el coche da error.",
  ],
  preguntas: [
    { pregunta: "¿Es legal la luz ambiental en el coche?", respuesta: "Las luces de interior no están prohibidas, pero no deben deslumbrar ni confundirse con luces de emergencia desde fuera. Úsalas suaves y nunca intermitentes rojas o azules visibles desde el exterior." },
    PROBADO,
    AFILIADO,
  ],
  comparativa: "luces-interior",
};


// ─────────────────────────── Búsquedas concretas (16/12, programados: ver calendario.ts) ───────────────────────────

const BALIZAS_BARATAS: Ranking = {
  ...BALIZAS,
  slug: "mejores-balizas-v16-baratas",
  publicar: "2026-12-16",
  titulo: "Las mejores balizas V16 baratas (menos de 15 €)",
  h1: "Las mejores balizas V16 baratas",
  descripcion: "Balizas V16 conectadas y homologadas por menos de 15 € en Amazon.es: hasta qué año incluyen los datos, sujeción y precio de hoy. Obligatorias desde 2026.",
  resumen: "V16 conectadas y homologadas por menos de 15 €.",
  grupo: "Por precio",
  filtro: { categoria: "emergencia", maxEuros: 15 },
  respuesta: "Una V16 barata cumple lo mismo que una cara si está homologada y conectada a la DGT 3.0: entre las baratas, mira hasta qué año incluye los datos y que la sujeción sirva para tu techo.",
  intro: [
    "Todas las balizas V16 conectadas y homologadas tienen que cumplir los mismos requisitos de luz y conexión con la DGT, así que no hace falta gastar mucho. Esta lista junta las que hoy cuestan menos de 15 € en Amazon.es.",
    "Lo que sí cambia entre unas y otras es hasta qué año incluyen la conexión, cómo se sujetan al techo y el tipo de pila o batería.",
  ],
  lecturas: ["/guias/baliza-v16-obligatoria", "/mejores/mejores-balizas-v16-conectadas", "/guias/kit-emergencia-coche-electrico"],
};

const DASHCAM_TRASERA: Ranking = {
  ...DASHCAMS,
  slug: "mejores-dashcam-delantera-y-trasera",
  publicar: "2026-12-16",
  titulo: "Las mejores dashcam con cámara delantera y trasera",
  h1: "Las mejores dashcam delantera y trasera",
  descripcion: "Dashcam con cámara trasera: resolución de cada cámara, tarjeta incluida, GPS y modo aparcamiento, con el precio de hoy en Amazon.es y cuál elegir.",
  resumen: "Graban delante y detrás: resolución, tarjeta y modo aparcamiento.",
  filtro: { categoria: "camaras", buscar: "delantera y trasera|4k\\s?\\+|\\+\\s?(1080p|2k|4k)|frontal y trasera" },
  respuesta: "Si conduces mucho en ciudad, la cámara trasera es la que graba los golpes por alcance; elige una que grabe al menos 1080p detrás y que el cable trasero llegue a tu luneta.",
  intro: [
    "Una dashcam doble lleva una cámara delante y otra pequeña en la luneta trasera unida por cable. Es útil sobre todo en ciudad, donde los golpes por detrás son de los más habituales.",
    "Fíjate en la resolución de cada cámara por separado: «4K+1080P» quiere decir 4K delante y Full HD detrás.",
  ],
  lecturas: ["/guias/dashcam-legal-en-espana", "/mejores/mejores-dashcam-para-coche", "/mejores/mejores-dashcam-4k"],
};

const CABLES_22: Ranking = {
  ...CABLES,
  slug: "mejores-cables-tipo-2-22-kw",
  publicar: "2026-12-18",
  titulo: "Los mejores cables Tipo 2 de 22 kW (trifásicos)",
  h1: "Los mejores cables Tipo 2 de 22 kW",
  descripcion: "Cables de carga Tipo 2 de 22 kW y 32 A trifásicos: longitud, certificados y precio de hoy en Amazon.es, y cuándo compensa uno de 22 kW.",
  resumen: "Trifásicos de 32 A: longitud y certificados.",
  filtro: { categoria: "carga", buscar: "22\\s?kw", excluir: "monof" },
  respuesta: "Un cable de 22 kW vale en cualquier poste de alterna y para cualquier coche, pero tu eléctrico cargará a lo que admita su cargador de a bordo (muchos, 11 kW): compra uno de 22 kW si quieres no preocuparte más del cable.",
  intro: [
    "Un cable Tipo 2 de 22 kW es trifásico y de 32 A: es el más capaz para carga en alterna. Sirve también en postes monofásicos y en coches que cargan menos, porque la potencia la limita siempre el elemento más lento.",
    "La diferencia de precio con uno de 11 kW suele ser pequeña, por eso muchos conductores lo compran para no tener que cambiarlo si cambian de coche.",
  ],
  lecturas: ["/guias/cuanto-tarda-en-cargar-un-coche-electrico", "/guias/cable-tipo-2-cual-comprar", "/mejores/mejores-cables-de-carga-tipo-2", "/mejores/mejores-bolsas-para-cable-de-carga"],
};

const INFLADORES_BATERIA: Ranking = {
  ...INFLADORES,
  slug: "mejores-infladores-con-bateria",
  publicar: "2026-12-20",
  titulo: "Los mejores infladores de ruedas inalámbricos (con batería)",
  h1: "Los mejores infladores de ruedas con batería",
  descripcion: "Infladores y compresores de aire inalámbricos con batería para el coche: capacidad, caudal, parada automática y precio de hoy en Amazon.es.",
  resumen: "Sin cable: batería, caudal y parada automática.",
  filtro: { categoria: "infladores", buscar: "inal[aá]mbric|mah|recargable" },
  respuesta: "Con batería es más cómodo: llegas a las cuatro ruedas sin cables y lo cargas por USB. Busca parada automática y, si vas a inflar ruedas muy bajas, la batería más grande.",
  intro: [
    "Un inflador con batería se usa como una herramienta más: lo llevas a la rueda, marcas la presión y se para solo. No depende de la toma de 12 V del coche, que en algunos eléctricos está lejos o solo da corriente con el coche encendido.",
    "La batería anunciada en mAh sirve para comparar entre ellos; para rellenar presiones da de sobra, pero inflar una rueda desde cero gasta bastante más.",
  ],
  lecturas: ["/guias/presion-neumaticos-coche-electrico", "/mejores/mejores-infladores-de-neumaticos", "/mejores/mejores-infladores-baratos"],
};

const PROTECTORES_PANTALLA: Ranking = {
  slug: "mejores-protectores-pantalla-coche-electrico",
  publicar: "2026-12-22",
  titulo: "Los mejores protectores de pantalla para coche eléctrico",
  h1: "Los mejores protectores de pantalla para tu eléctrico",
  descripcion: "Protectores de cristal templado para la pantalla del Kia EV3, BYD, Renault 5 y otros eléctricos: medida, modelo y años compatibles y precio de hoy en Amazon.es.",
  resumen: "Cristal templado a medida de cada modelo.",
  grupo: "Interior",
  filtro: { categoria: "pantalla" },
  respuesta: "Lo único que importa de verdad es que sea a medida de tu modelo y año (la pulgada de la pantalla lo dice todo); después, que sea de cristal templado y, si te molestan los reflejos, mate.",
  intro: [
    "Las pantallas táctiles de los eléctricos se llevan huellas, polvo y algún golpe con las llaves o el móvil. Un protector de cristal templado cuesta poco y evita rayas en una pieza cara de cambiar.",
    "Cada protector está cortado para una pantalla concreta, así que esta lista va por modelos: busca el tuyo y comprueba años y pulgadas en la ficha.",
  ],
  datos: [
    { etiqueta: "Pantalla", re: "(\\d{1,2}[.,]\\d)\\s?(?:\"|''|pulgadas|in\\b)", formato: (v) => `${v.replace(".", ",")}"` },
    { etiqueta: "Cristal templado", re: "cristal templado|vidrio templado|tempered|9h" },
    { etiqueta: "Mate / antirreflejos", re: "mate|antirreflej|anti.?glare" },
  ],
  pros: [
    { re: "cristal templado|vidrio templado|tempered", texto: "Cristal templado, según la ficha." },
    { re: "9h", texto: "Dureza 9H anunciada." },
    { re: "mate|antirreflej|anti.?glare", texto: "Acabado mate que reduce reflejos y huellas." },
    { re: "\\[?2 (pzs|unidades|piezas)|pack de 2|2 piezas", texto: "Trae dos: uno de repuesto o para el cuadro." },
    { re: "burbujas|f[aá]cil (de )?instal", texto: "Promete instalación fácil y sin burbujas." },
  ],
  faltas: [{ re: "20\\d\\d", texto: "La ficha no indica los años del modelo: confírmalos antes de comprar." }],
  queMirar: ["Modelo, año y pulgadas de tu pantalla.", "Cristal templado mejor que film de plástico.", "Mate si te molestan los reflejos; brillante si prefieres más nitidez.", "Si incluye el del cuadro de instrumentos."],
  errores: ["Comprar por pulgadas sin mirar el modelo: los cortes y esquinas cambian.", "Ponerlo con polvo: limpia bien y hazlo en un sitio sin corrientes."],
  preguntas: [
    { pregunta: "¿Afecta el protector a la respuesta táctil?", respuesta: "Un cristal templado fino a medida apenas se nota. Si la ficha habla de sensibilidad táctil, mejor." },
    PROBADO,
    AFILIADO,
  ],
  lecturas: ["/guias/primeros-accesorios-coche-electrico"],
};

const SOPORTES_MAGSAFE: Ranking = {
  ...SOPORTES,
  slug: "mejores-soportes-magsafe-coche",
  publicar: "2026-12-24",
  titulo: "Los mejores soportes de móvil MagSafe para coche",
  h1: "Los mejores soportes MagSafe para el coche",
  descripcion: "Soportes de móvil magnéticos MagSafe para el coche: rejilla o ventosa, fuerza de los imanes y precio de hoy en Amazon.es, y si valen para Android.",
  resumen: "Magnéticos para iPhone con MagSafe (y Android con anilla).",
  grupo: "Interior",
  filtro: { categoria: "soportes", buscar: "magsafe" },
  respuesta: "Si tienes un iPhone con MagSafe, un soporte magnético es lo más cómodo: acercas el móvil y se queda. Con Android o con funda gruesa necesitarás una anilla metálica o una funda compatible MagSafe.",
  intro: [
    "Los soportes MagSafe sujetan el móvil con imanes, sin pinzas. Encajan con los iPhone que llevan MagSafe y con fundas compatibles; en otros móviles hace falta pegar una anilla metálica.",
    "En muchos eléctricos el salpicadero es liso y con pocas rejillas a mano, así que mira bien si te conviene la versión de rejilla o la de ventosa.",
  ],
  lecturas: ["/mejores/mejores-soportes-de-movil-para-coche", "/mejores/mejores-cargadores-usb-c-60w-para-coche"],
};

const CARGADORES_60W: Ranking = {
  ...CARGADORES_USB,
  slug: "mejores-cargadores-usb-c-60w-para-coche",
  publicar: "2026-12-25",
  titulo: "Los mejores cargadores de coche USB-C de 60 W o más",
  h1: "Los mejores cargadores de coche USB-C de 60 W o más",
  descripcion: "Cargadores de mechero USB-C de 60 W a 130 W para cargar el móvil rápido, la tablet o el portátil en el coche, con el precio de hoy en Amazon.es.",
  resumen: "Para portátil, tablet y carga rápida: 60 W o más.",
  filtro: { categoria: "cargadores-usb", buscar: "\\b(6\\d|[7-9]\\d|1[0-4]\\d)\\s?w\\b", excluir: "pd\\s?36w|\\b30w" },
  respuesta: "Para un portátil necesitas al menos 60 W en un solo puerto USB-C; ojo, porque muchas fichas suman la potencia de todos los puertos. Para móvil y tablet, con 30-45 W por puerto vas sobrado.",
  intro: [
    "Un cargador de mechero de 60 W o más permite cargar un portátil USB-C en el coche o dos móviles a la vez a buena velocidad. En un eléctrico, la toma de 12 V tira de la batería de 12 V, que se recarga desde la principal mientras el coche está encendido.",
    "La potencia que anuncian muchos es la suma de todos los puertos. Lo importante es la que da un puerto solo: búscala en las ventajas de la ficha.",
  ],
  lecturas: ["/mejores/mejores-cargadores-usb-c-para-coche", "/mejores/mejores-soportes-magsafe-coche"],
};

const DASHCAM_4K: Ranking = {
  ...DASHCAMS,
  slug: "mejores-dashcam-4k",
  publicar: "2026-12-27",
  titulo: "Las mejores dashcam 4K para coche",
  h1: "Las mejores dashcam 4K",
  descripcion: "Cámaras de coche con grabación 4K: sensor, cámara trasera, GPS, WiFi y tarjeta incluida, con el precio de hoy en Amazon.es y cuál elegir.",
  resumen: "Grabación 4K: sensor, trasera, GPS y WiFi.",
  filtro: { categoria: "camaras", buscar: "4k|2160p" },
  respuesta: "El 4K ayuda a leer matrículas a más distancia, pero de noche manda el sensor: si conduces a menudo de noche, prioriza un sensor STARVIS frente a una cifra de resolución más alta.",
  intro: [
    "Una dashcam 4K graba con más detalle que una 2K o Full HD, lo que se nota sobre todo al leer matrículas de lejos o en movimiento. A cambio, los vídeos ocupan más y conviene una tarjeta de buena capacidad y resistencia.",
    "Que la ficha diga 4K no garantiza buena imagen de noche: el sensor y el procesado importan tanto como la resolución.",
  ],
  lecturas: ["/guias/dashcam-legal-en-espana", "/mejores/mejores-dashcam-delantera-y-trasera", "/mejores/mejores-dashcam-baratas"],
};

const NEVERAS_230: Ranking = {
  ...NEVERAS,
  slug: "mejores-neveras-coche-12v-y-230v",
  publicar: "2026-12-29",
  titulo: "Las mejores neveras para coche de 12 V y 230 V",
  h1: "Las mejores neveras de coche que también van a 230 V",
  descripcion: "Neveras portátiles que funcionan en el coche (12 V) y en un enchufe de casa (230 V): litros, tipo de frío y precio de hoy en Amazon.es.",
  resumen: "Para el coche y para casa o el camping: 12 V y 230 V.",
  filtro: { categoria: "neveras", buscar: "230|220|ac/dc|100-240" },
  respuesta: "Si la vas a enchufar también en casa, en el hotel o en un camping, que funcione a 230 V evita comprar un adaptador. Para enfriar de verdad, compresor; para mantener frío, termoeléctrica.",
  intro: [
    "Una nevera que admite 12 V y 230 V se enchufa al coche durante el viaje y a un enchufe normal al llegar. Así puedes enfriarla en casa la noche antes y no gastar nada del coche al empezar.",
    "Fíjate en si es termoeléctrica (enfría unos grados por debajo del ambiente) o de compresor (enfría y congela de verdad, pero cuesta y pesa más).",
  ],
  lecturas: ["/mejores/mejores-neveras-portatiles-para-coche", "/guias/viajar-con-perro-en-coche-electrico"],
};

const ANTIHIELO_MAGNETICOS: Ranking = {
  ...ANTIHIELO,
  slug: "mejores-protectores-parabrisas-magneticos",
  publicar: "2027-01-01",
  titulo: "Los mejores protectores de parabrisas magnéticos antihielo",
  h1: "Los mejores protectores de parabrisas magnéticos",
  descripcion: "Cubiertas antihielo para el parabrisas con imanes: cuántos imanes, medidas, fijación a las puertas y precio de hoy en Amazon.es.",
  resumen: "Con imanes: se ponen y se quitan en segundos.",
  filtro: { categoria: "invierno", buscar: "im[aá]n|magn[eé]tic" },
  respuesta: "Los imanes la sujetan mientras la colocas; lo que evita que se la lleve el viento son las solapas o clips a las puertas. Busca las dos cosas.",
  intro: [
    "Una cubierta magnética se coloca sola sobre el capó y los bordes del techo, sin pelearte con gomas. Por la mañana la quitas, la sacudes y tienes el parabrisas limpio sin rascar ni gastar batería desempañando.",
    "Los imanes solo agarran en carrocería de acero: si tu coche tiene partes de aluminio o plástico donde apoya la cubierta, confía en las solapas de las puertas.",
  ],
  lecturas: ["/guias/coche-electrico-en-invierno", "/mejores/mejores-protectores-parabrisas-antihielo"],
};

const ASPIRADORES_BARATOS: Ranking = {
  ...ASPIRADORES,
  slug: "mejores-aspiradores-coche-baratos",
  publicar: "2027-01-02",
  titulo: "Los mejores aspiradores de coche baratos (menos de 30 €)",
  h1: "Los mejores aspiradores de coche baratos",
  descripcion: "Aspiradores de mano sin cable para el coche por menos de 30 € en Amazon.es: succión, batería y filtro, con el precio de hoy.",
  resumen: "Sin cable y por menos de 30 €.",
  grupo: "Por precio",
  filtro: { categoria: "aspiradores", maxEuros: 30 },
  respuesta: "Por menos de 30 € hay aspiradores de mano de sobra para migas, arena y polvo; si tienes perro y quieres quitar pelo incrustado, sube de presupuesto.",
  intro: ["No hace falta gastar mucho para tener el coche limpio a diario. Estos son los aspiradores de mano del catálogo que hoy cuestan menos de 30 €, ordenados por lo que anuncia su ficha."],
  lecturas: ["/mejores/mejores-aspiradores-de-coche", "/mejores/mejores-kits-de-limpieza-de-coche", "/guias/viajar-con-perro-en-coche-electrico"],
};

const INFLADORES_BARATOS: Ranking = {
  ...INFLADORES,
  slug: "mejores-infladores-baratos",
  publicar: "2027-01-03",
  titulo: "Los mejores infladores de ruedas baratos (menos de 25 €)",
  h1: "Los mejores infladores de ruedas baratos",
  descripcion: "Infladores y compresores de aire portátiles por menos de 25 € en Amazon.es: parada automática, batería y precio de hoy.",
  resumen: "Por menos de 25 €, con parada automática.",
  grupo: "Por precio",
  filtro: { categoria: "infladores", maxEuros: 25 },
  respuesta: "Por menos de 25 € ya hay infladores con parada automática y pantalla digital: para revisar la presión una vez al mes, no necesitas más.",
  intro: ["Revisar la presión de las ruedas es de lo que más ayuda a la autonomía y no necesita un compresor caro. Estos son los infladores del catálogo que hoy cuestan menos de 25 €."],
  lecturas: ["/guias/presion-neumaticos-coche-electrico", "/mejores/mejores-infladores-con-bateria", "/mejores/mejores-infladores-de-neumaticos"],
};

const PARASOLES_PARAGUAS: Ranking = {
  ...PARASOLES,
  slug: "mejores-parasoles-tipo-paraguas",
  publicar: "2027-01-04",
  titulo: "Los mejores parasoles de coche tipo paraguas",
  h1: "Los mejores parasoles tipo paraguas",
  descripcion: "Parasoles de coche tipo paraguas o retráctiles para el parabrisas: medidas, varilla y precio de hoy en Amazon.es.",
  resumen: "Se abren como un paraguas y se guardan en la puerta.",
  filtro: { categoria: "parasoles", buscar: "paraguas|retr[aá]ctil" },
  respuesta: "El parasol paraguas se abre y se guarda en segundos y ocupa poco, pero mide bien tu parabrisas: si se queda corto, entra sol por los lados.",
  intro: ["Los parasoles tipo paraguas se despliegan dentro del coche y se apoyan en el retrovisor y el salpicadero. Son de los más cómodos de guardar, en la puerta o en la guantera."],
  lecturas: ["/mejores/mejores-parasoles-de-coche", "/mejores/mejores-protectores-parabrisas-antihielo"],
};

// Por modelo: aparecen solos en cuanto el catálogo tiene 3 o más productos de ese modelo (ver publicables).

function consolaDe(m: { id: IdModelo; nombre: string }): Ranking {
  return {
    slug: `mejores-organizadores-consola-${m.id}`,
    publicar: "2026-12-30",
    titulo: `Los mejores organizadores de consola para el ${m.nombre}`,
    h1: `Los mejores organizadores de consola para el ${m.nombre}`,
    descripcion: `Bandejas y cajas a medida para la consola central y el reposabrazos del ${m.nombre}, con el precio de hoy en Amazon.es y qué mirar antes de comprar.`,
    resumen: `Bandejas a medida de la consola del ${m.nombre}.`,
    grupo: "Por modelo",
    filtro: { categoria: "consola", modelo: m.id, soloModelo: true },
    respuesta: `Un organizador a medida del ${m.nombre} aprovecha huecos que de serie quedan abiertos; mira bien en la ficha la versión y el año, porque algunos solo valen para un acabado.`,
    intro: [
      `Los huecos de la consola central del ${m.nombre} son amplios y abiertos, y lo que dejas dentro rueda en cada curva. Las bandejas y cajas a medida encajan en esos huecos y los dividen.`,
      "Antes de comprar, revisa los años y la versión que indica la ficha: un cambio pequeño de diseño entre años puede hacer que no encaje.",
    ],
    datos: [
      { etiqueta: "Material", re: "(silicona|tpe|abs|pl[aá]stico|cuero)", formato: (v) => v[0]!.toUpperCase() + v.slice(1).toLowerCase() },
      { etiqueta: "Piezas", re: "(\\d)\\s?(?:pzs|piezas|unidades)" },
    ],
    pros: [
      { re: "silicona|tpe", texto: "Base de silicona o TPE: no hace ruido y se lava." },
      { re: "antidesliz", texto: "Base antideslizante." },
      { re: "(\\d)\\s?(?:pzs|piezas|unidades)", texto: "Juego de $1 piezas." },
      { re: "reposabrazos", texto: "Incluye el hueco del reposabrazos." },
    ],
    faltas: [{ re: "20\\d\\d", texto: "La ficha no indica los años del modelo: confírmalos con el vendedor." }],
    queMirar: ["Años y versión del coche.", "Qué hueco ocupa (bajo la consola, reposabrazos, portavasos).", "Material: silicona o TPE hacen menos ruido."],
    errores: ["Comprar el de la versión híbrida o de otro año.", "Tapar con el organizador la zona de carga inalámbrica si la usas."],
    preguntas: [PROBADO, AFILIADO],
    lecturas: [`/guias/accesorios-${m.id}`, `/mejores/mejores-accesorios-${m.id}`],
  };
}

function bandejaMaleteroDe(m: { id: IdModelo; nombre: string }): Ranking {
  return {
    slug: `mejores-bandejas-maletero-${m.id}`,
    publicar: "2026-12-31",
    titulo: `Las mejores bandejas de maletero para el ${m.nombre}`,
    h1: `Las mejores bandejas de maletero para el ${m.nombre}`,
    descripcion: `Bandejas y alfombrillas de maletero a medida del ${m.nombre}: material, borde y precio de hoy en Amazon.es, y qué mirar antes de comprar.`,
    resumen: `Protección a medida del maletero del ${m.nombre}.`,
    grupo: "Por modelo",
    filtro: { categoria: "maletero", modelo: m.id, soloModelo: true },
    respuesta: `Para el ${m.nombre}, una bandeja de goma o TPE con borde alto protege mejor de líquidos y barro que una alfombrilla plana; comprueba si es para el piso de carga alto o bajo.`,
    intro: [
      `Una bandeja a medida del maletero del ${m.nombre} protege la moqueta de serie de la compra, el barro o el cable de carga mojado, y se saca para lavarla.`,
      "Muchos coches tienen el piso del maletero regulable en altura: las fichas suelen indicar si la bandeja es para la posición alta o la baja.",
    ],
    datos: [
      { etiqueta: "Material", re: "(tpe|goma|caucho|xpe)", formato: (v) => v.toUpperCase() },
      { etiqueta: "Borde alto", re: "borde (extra )?alto|cubeta|bordes elevados" },
      { etiqueta: "Piso", re: "(piso (de carga )?(superior|inferior|alto|bajo)|maletero superior|maletero inferior)" },
    ],
    pros: [
      { re: "tpe|goma|caucho", texto: "De goma o TPE: se lava con agua." },
      { re: "borde (extra )?alto|cubeta|bordes elevados", texto: "Borde alto que retiene líquidos." },
      { re: "antidesliz", texto: "Base antideslizante." },
      { re: "imperme", texto: "Impermeable, según la ficha." },
    ],
    faltas: [{ re: "superior|inferior|alto|bajo", texto: "La ficha no aclara si es para el piso alto o bajo del maletero." }],
    queMirar: ["Años del coche y si es la versión eléctrica.", "Piso de carga alto o bajo.", "Borde alto si llevas líquidos, barro o la compra."],
    errores: ["Comprarla para el piso equivocado del maletero.", "Confundirla con un juego de alfombrillas del habitáculo."],
    preguntas: [PROBADO, AFILIADO],
    lecturas: [`/guias/accesorios-${m.id}`, `/mejores/mejores-alfombrillas-${m.id}`, "/guias/organizar-maletero-coche-electrico"],
  };
}

const TODOS: Ranking[] = [
  ASPIRADORES,
  INFLADORES,
  CABLES,
  DASHCAMS,
  SOPORTES,
  CARGADORES_USB,
  PARASOLES,
  BALIZAS,
  MALETERO,
  NEVERAS,
  FUNDAS,
  MASCOTAS,
  ORGANIZADORES,
  BOLSAS_CABLE,
  ARRANCADORES,
  LIMPIEZA,
  ANTIHIELO,
  MARTILLOS,
  LUCES,
  ...MODELOS.map(alfombrillasDe),
  ...MODELOS.map(accesoriosDe),
  MENOS_DE_20,
  MENOS_DE_50,
  DASHCAM_BARATAS,
  BALIZAS_BARATAS,
  DASHCAM_TRASERA,
  CABLES_22,
  INFLADORES_BATERIA,
  PROTECTORES_PANTALLA,
  SOPORTES_MAGSAFE,
  CARGADORES_60W,
  DASHCAM_4K,
  NEVERAS_230,
  ...MODELOS.map(consolaDe),
  ...MODELOS.map(bandejaMaleteroDe),
  ANTIHIELO_MAGNETICOS,
  ASPIRADORES_BARATOS,
  INFLADORES_BARATOS,
  PARASOLES_PARAGUAS,
];

/** Todos, también los programados (para el calendario y las pruebas). */
export const TODOS_LOS_RANKINGS: Ranking[] = TODOS;

/** Publicados hoy: sin fecha o con la fecha ya llegada (ver calendario.ts). */
export const RANKINGS: Ranking[] = TODOS.filter(yaPublicado);

export const RANKING_POR_SLUG = new Map(RANKINGS.map((r) => [r.slug, r]));

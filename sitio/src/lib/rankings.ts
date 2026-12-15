import type { IdModelo, PreguntaFrecuente } from "@/core";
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
  filtro: { categoria: "carga" },
  respuesta: "Elige la potencia de tu cargador de a bordo (7,4 kW monofásico o 11 kW trifásico en la mayoría) y 5 metros de cable; uno de 22 kW sirve en cualquier punto, pero tu coche no cargará más rápido.",
  intro: [
    "El cable Tipo 2 es el que usas en los puntos de carga públicos en corriente alterna que no llevan manguera propia. Muchos coches lo traen de serie, pero no todos, y tener uno de 5 o más metros evita problemas para llegar al conector.",
    "Tu coche carga como mucho a lo que admite su cargador de a bordo. Un cable de más potencia no acelera la carga, pero tampoco hace daño y te sirve si cambias de coche.",
  ],
  datos: [
    { etiqueta: "Potencia", re: "(\\d+(?:[.,]\\d)?)\\s?kw", formato: kw },
    { etiqueta: "Fases", re: "(trif[aá]sic|monof[aá]sic|1 fase)", formato: (v) => (/trif/i.test(v) ? "Trifásico" : "Monofásico") },
    { etiqueta: "Longitud", re: "(\\d+(?:[.,]\\d)?)\\s?(?:m\\b|metros)", formato: (v) => `${v} m` },
    { etiqueta: "Certificado", re: "(t[uü]v|ce\\b|iec)" },
  ],
  pros: [
    { re: "22\\s?kw", texto: "22 kW trifásico: vale para cualquier punto de carga en alterna." },
    { re: "(t[uü]v)", texto: "Certificación TÜV según la ficha." },
    { re: "ip\\s?(5[5-9]|6\\d)", texto: "Protección contra agua y polvo (IP) anunciada." },
    { re: "bolsa", texto: "Incluye bolsa de transporte." },
    { re: "(6|7|8|10)\\s?(m\\b|metros)", texto: "Cable largo: llega aunque el punto esté lejos." },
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
    { caso: "Puntos de carga lejos de la plaza", re: "(6|7|8|10)\\s?(m\\b|metros)", porque: "El cable más largo de la lista." },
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
    { etiqueta: "Datos hasta", re: "(\\d{1,2}/20\\d\\d|20[3-4]\\d)" },
    { etiqueta: "Pack", re: "(pack de 2|2 unidades|pack 2)", formato: () => "2 unidades" },
    { etiqueta: "Homologada DGT", re: "homologad" },
  ],
  pros: [
    { re: "(\\d{1,2}/20\\d\\d|20[3-4]\\d)", texto: "Conexión incluida hasta $1, según la ficha." },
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
  { re: "tpe", texto: "De TPE: no huele y se lava con agua." },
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
    filtro: { categoria: ["alfombrillas"], modelo: m.id, soloModelo: true },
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

export const RANKINGS: Ranking[] = [
  ASPIRADORES,
  INFLADORES,
  CABLES,
  DASHCAMS,
  SOPORTES,
  CARGADORES_USB,
  PARASOLES,
  BALIZAS,
  MALETERO,
  ...MODELOS.map(alfombrillasDe),
  ...MODELOS.map(accesoriosDe),
  MENOS_DE_20,
  MENOS_DE_50,
  DASHCAM_BARATAS,
];

export const RANKING_POR_SLUG = new Map(RANKINGS.map((r) => [r.slug, r]));

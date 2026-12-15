import type { PreguntaFrecuente } from "@/core";

/**
 * Guía propia de cada categoría del menú lateral (/comparativas/<id>): qué es, para qué sirve, compatibilidad,
 * instalación, qué mirar al comprar y preguntas frecuentes. Regla: nada de pruebas propias, notas ni cifras inventadas.
 * Lo que depende del fabricante o del manual del coche se dice así.
 */
export interface GuiaCategoria {
  titulo: string;
  descripcion: string;
  queEs: string[];
  paraQue: string[];
  compatibilidad: string;
  /** Orientativo: si se pone sin herramientas, con algo de maña o mejor en taller. */
  dificultad: string;
  pasos: string[];
  /** Advertencia destacada (seguridad, normativa, manual del coche). */
  aviso?: string;
  queMirar: string[];
  preguntas: PreguntaFrecuente[];
  /** Otras categorías relacionadas (ids de comparativas). */
  relacionadas: string[];
  /** Guías relacionadas (slugs de /guias). */
  guias: string[];
  fuentes?: { texto: string; url: string }[];
}

export const GUIAS_CATEGORIA: Record<string, GuiaCategoria> = {
  "cables-tipo-2": {
    titulo: "Cable Tipo 2 y cargador portátil para coche eléctrico: cuál comprar",
    descripcion: "Cables Tipo 2 para postes públicos y cargadores portátiles para enchufe: potencia, fases, longitud y qué mirar antes de comprar para tu coche eléctrico.",
    queEs: [
      "Aquí entran dos productos distintos. El cable Tipo 2 a Tipo 2 sirve para cargar en los postes de corriente alterna que no llevan manguera propia. El cargador portátil (también llamado de emergencia o EVSE) se enchufa a una toma de casa y lleva una caja de control en el cable.",
      "Todos los eléctricos vendidos en Europa usan el conector Tipo 2 para la carga en alterna, así que estos productos valen para cualquier marca. Lo que cambia es la potencia a la que cargarás.",
    ],
    paraQue: [
      "Cargar en postes públicos de alterna que no tienen cable.",
      "Cargar en casa o en un viaje desde un enchufe, aunque sea despacio.",
      "Llevar siempre un plan B en el maletero.",
    ],
    compatibilidad:
      "El conector Tipo 2 es el estándar europeo, así que cualquier eléctrico actual lo admite. La velocidad la marca el menor de tres límites: la instalación o el poste, el propio cable o cargador y el cargador de a bordo de tu coche (muchos compactos admiten 7 u 11 kW en alterna).",
    dificultad: "Fácil: se enchufa y listo",
    pasos: [
      "Cable Tipo 2: conecta primero el extremo al poste y después al coche; desconecta al revés cuando termine.",
      "Cargador portátil: enchúfalo directamente a la toma, sin alargadores ni regletas.",
      "Si el cargador permite elegir los amperios, empieza bajo y súbelo solo si el enchufe y la instalación están en buen estado.",
    ],
    aviso: "La carga mantiene mucha potencia durante horas. No uses alargadores ni regletas y, si notas calor u olor en el enchufe, desconecta y consulta a un electricista.",
    queMirar: [
      "Intensidad y fases: 16 A o 32 A, monofásico o trifásico. Más no carga más rápido si tu coche no lo admite.",
      "Longitud del cable: 5 m suele bastar, pero mide cómo aparcas.",
      "Protección contra agua y polvo (IP) si va a quedarse fuera.",
      "Que el vendedor declare la certificación CE y la garantía.",
      "Bolsa de transporte: el cable ocupa y conviene llevarlo ordenado en el maletero.",
    ],
    preguntas: [
      { pregunta: "¿Qué cable necesito para un poste público?", respuesta: "En los postes de alterna que no llevan manguera, un cable Tipo 2 a Tipo 2. Los cargadores rápidos de continua ya llevan su propio cable CCS." },
      { pregunta: "¿Puedo cargar el coche en un enchufe normal?", respuesta: "Sí, con un cargador portátil, pero es lento. Para usarlo a diario conviene que un electricista revise el enchufe y la línea." },
      { pregunta: "¿Un cable de 22 kW carga más rápido?", respuesta: "Solo si el poste y tu coche admiten esa potencia. Si tu coche carga a 11 kW en alterna, no pasarás de ahí aunque el cable admita más." },
    ],
    relacionadas: ["maletero", "infladores-neumaticos", "balizas-v16"],
    guias: ["cable-tipo-2-cual-comprar", "primeros-accesorios-coche-electrico"],
  },
  "cargadores-usb-coche": {
    titulo: "Cargador USB-C para el coche: mechero e inalámbrico",
    descripcion: "Cargadores de mechero con USB-C y carga rápida, y cargadores inalámbricos para el coche: potencia, puertos y qué mirar antes de comprar.",
    queEs: [
      "Son cargadores que se enchufan en la toma de 12 V del coche (la del antiguo mechero) y dan uno o varios puertos USB-C o USB-A. También hay cargadores inalámbricos a medida para algunos modelos.",
    ],
    paraQue: ["Cargar el móvil rápido mientras usas el navegador.", "Cargar dos aparatos a la vez, delante y detrás.", "Añadir USB-C si tu coche tiene pocos puertos o son lentos."],
    compatibilidad: "Casi todos los coches tienen una toma de 12 V, pero su sitio cambia: en algunos está en un hueco estrecho donde no cabe un cargador grande. Los inalámbricos a medida solo valen para el modelo que indica la ficha.",
    dificultad: "Fácil, sin herramientas",
    pasos: ["Enchufa el cargador en la toma de 12 V.", "Usa un cable USB-C que admita la potencia del cargador.", "Comprueba en el móvil que indica carga rápida."],
    queMirar: [
      "Potencia por puerto: para un móvil reciente, al menos 20 W por USB-C con Power Delivery.",
      "Potencia total: si cargas dos aparatos, se reparte.",
      "Tamaño: que quepa en el hueco de la toma de tu coche.",
      "Si incluye cable o hay que comprarlo aparte.",
    ],
    preguntas: [
      { pregunta: "¿Gasta batería del coche eléctrico?", respuesta: "Muy poca: un móvil se carga con unos pocos vatios frente a los miles que mueve el coche. Aun así, en muchos coches la toma de 12 V se apaga al cerrar el coche." },
      { pregunta: "¿Vale para cargar un portátil?", respuesta: "Solo si el cargador da suficiente potencia por un puerto (65 W o más es lo habitual para portátiles). Revísalo en la ficha." },
    ],
    relacionadas: ["soportes-movil", "camaras-coche", "organizadores-consola"],
    guias: ["regalos-para-coche-electrico", "accesorios-baratos-coche-electrico"],
  },
  alfombrillas: {
    titulo: "Alfombrillas a medida para coche eléctrico: goma, TPE o moqueta",
    descripcion: "Alfombrillas a medida para Kia EV3, Renault 5, BYD Dolphin Surf, Leapmotor B10 y más: materiales, piezas incluidas y cómo elegir.",
    queEs: [
      "Son alfombrillas cortadas para el suelo de un modelo concreto, con bordes altos que retienen agua, barro y arena. Las hay de goma, de TPE (un plástico flexible sin olor) y de moqueta.",
      "En los eléctricos el suelo suele ser plano porque la batería va debajo, así que un juego a medida cubre muy bien. Algunos incluyen también el maletero o el frunk.",
    ],
    paraQue: ["Proteger la moqueta original desde el primer día.", "Limpiar el coche con agua en un minuto.", "Mantener el valor del coche si lo vendes o devuelves el renting."],
    compatibilidad: "Van a medida: busca tu modelo y los años exactos en la ficha. Un mismo modelo puede cambiar el suelo entre versiones, y algunos juegos solo valen para coches con volante a la izquierda.",
    dificultad: "Fácil, sin herramientas",
    pasos: [
      "Quita las alfombrillas de serie.",
      "Coloca primero la del conductor y engánchala en los anclajes originales si los tiene.",
      "Comprueba que no toca los pedales en ningún punto.",
    ],
    aviso: "Nunca pongas una alfombrilla encima de otra en el lado del conductor: puede desplazarse y bloquear los pedales.",
    queMirar: ["Que la ficha nombre tu modelo y tus años.", "Qué piezas trae: delanteras, traseras, maletero.", "Material: goma o TPE para lluvia y barro; moqueta para un acabado más cálido.", "Que respete los anclajes del suelo."],
    preguntas: [
      { pregunta: "¿Mejor TPE o goma?", respuesta: "Las dos se limpian con agua. El TPE suele pesar menos y oler menos al principio; la goma es algo más pesada y se adapta bien al frío. Lo importante es el ajuste." },
      { pregunta: "¿Valen las de otro modelo de la misma marca?", respuesta: "No conviene: aunque sean de la misma marca, el suelo, los anclajes y la posición de los pedales cambian." },
    ],
    relacionadas: ["maletero", "organizadores-consola", "aspiradores-coche"],
    guias: ["primeros-accesorios-coche-electrico", "accesorios-kia-ev3", "accesorios-renault-5-e-tech"],
  },
  "organizadores-consola": {
    titulo: "Organizadores de consola central a medida para coche eléctrico",
    descripcion: "Bandejas y cajas para la consola central y el reposabrazos de los eléctricos más vendidos: qué hueco ocupan, materiales y compatibilidad.",
    queEs: [
      "Son bandejas o cajas moldeadas para un hueco concreto del coche: bajo la consola flotante, dentro del reposabrazos o junto al cargador inalámbrico. Muchos eléctricos tienen consolas abiertas donde todo se mueve, y estos organizadores lo resuelven.",
    ],
    paraQue: ["Que el móvil, las llaves y las monedas no vayan sueltos.", "Aprovechar huecos que de serie son poco prácticos.", "Evitar ruidos de objetos sueltos en marcha."],
    compatibilidad: "Van a medida del hueco: busca tu modelo y años. Algunas fichas avisan de versiones que no valen (por ejemplo, entre la versión eléctrica y la híbrida del mismo modelo).",
    dificultad: "Fácil, se encaja a presión",
    pasos: ["Vacía y limpia el hueco.", "Presenta la bandeja sin forzar.", "Encájala y comprueba que no roza con la tapa ni con los mandos."],
    queMirar: ["El hueco exacto que ocupa.", "Si lleva base de goma o flocado para que no suene.", "Si tapa algún puerto USB o el cargador inalámbrico.", "La compatibilidad con tu versión exacta."],
    preguntas: [{ pregunta: "¿Hace ruido en marcha?", respuesta: "Los que traen base de goma o flocado suelen hacer menos ruido. Si el ajuste es flojo, un poco de fieltro adhesivo lo arregla." }],
    relacionadas: ["alfombrillas", "protectores-pantalla", "cargadores-usb-coche"],
    guias: ["accesorios-leapmotor-b10", "accesorios-byd-dolphin-surf"],
  },
  "protectores-pantalla": {
    titulo: "Protector de pantalla para coche eléctrico: tamaño y acabado",
    descripcion: "Protectores de cristal templado para la pantalla central y el cuadro de instrumentos: cómo elegir el tamaño, mate o transparente, y cómo colocarlo.",
    queEs: ["Es una lámina de cristal templado cortada al tamaño de la pantalla de tu coche. Los hay transparentes, que conservan la nitidez, y mates, que quitan reflejos y huellas."],
    paraQue: ["Evitar arañazos en una pieza cara de cambiar.", "Reducir reflejos del sol.", "Que se noten menos las huellas."],
    compatibilidad: "Solo vale si coincide con tu pantalla: mira las pulgadas y el modelo. En algunos coches la pantalla cambia según el acabado o el año.",
    dificultad: "Fácil, con paciencia",
    pasos: ["Limpia la pantalla con la toallita húmeda y luego con la seca.", "Quita el polvo con la pegatina que suele venir.", "Alinea el protector antes de soltarlo y presiona desde el centro hacia fuera."],
    queMirar: ["Tamaño en pulgadas y si es la pantalla central o el cuadro.", "Mate o transparente.", "Si trae guía o marco de colocación.", "Cuántas unidades trae el pack."],
    preguntas: [{ pregunta: "¿El mate se ve peor?", respuesta: "Quita reflejos y huellas, pero resta algo de nitidez. Si conduces a menudo con sol de frente, suele compensar." }],
    relacionadas: ["organizadores-consola", "soportes-movil", "parasoles"],
    guias: ["primeros-accesorios-coche-electrico", "accesorios-byd-atto-2"],
  },
  "soportes-movil": {
    titulo: "Soporte de móvil para coche eléctrico: magnético, rejilla o salpicadero",
    descripcion: "Soportes de móvil para el coche: tipos de sujeción, MagSafe, rejilla o salpicadero, y cuál encaja mejor en un eléctrico.",
    queEs: ["Son soportes para llevar el móvil a la vista. Se sujetan con imán (MagSafe o placa metálica), con pinza a la rejilla del aire, con ventosa o con adhesivo al salpicadero."],
    paraQue: ["Usar el navegador del móvil sin cogerlo.", "Tener el móvil a mano para Android Auto o Apple CarPlay sin cable.", "Evitar multas por manipular el móvil al volante."],
    compatibilidad: "Son universales, pero no todos encajan igual: muchos eléctricos tienen rejillas finas o escondidas donde una pinza no agarra. En esos casos, mejor salpicadero o ventosa.",
    dificultad: "Fácil, sin herramientas",
    pasos: ["Decide el sitio: que no tape la vista ni la pantalla del coche.", "Limpia la superficie si es adhesivo o ventosa.", "Coloca el soporte y espera unas horas antes de cargarlo si es adhesivo."],
    queMirar: ["Tipo de sujeción y si tu móvil tiene MagSafe o necesita placa.", "Que no tape el airbag ni los mandos.", "Si gira para ponerlo en horizontal."],
    preguntas: [{ pregunta: "¿El imán afecta al móvil?", respuesta: "Los soportes magnéticos para móvil están pensados para ello y no dañan el teléfono. Si usas una funda gruesa, quizá necesites una placa metálica." }],
    relacionadas: ["cargadores-usb-coche", "camaras-coche", "protectores-pantalla"],
    guias: ["accesorios-baratos-coche-electrico", "regalos-para-coche-electrico"],
  },
  parasoles: {
    titulo: "Parasol de parabrisas para coche eléctrico: plegable o de paraguas",
    descripcion: "Parasoles para el parabrisas: tipos, medidas y cómo elegir uno que cubra bien y no choque con el espejo o la cámara.",
    queEs: ["Es una pantalla reflectante que se coloca por dentro del parabrisas con el coche aparcado. Los de paraguas se abren en segundos; los plegables o enrollables suelen ser más rígidos."],
    paraQue: ["Que el volante y los asientos no quemen en verano.", "Proteger la pantalla y el salpicadero del sol.", "Gastar menos batería enfriando el coche al volver."],
    compatibilidad: "Hay parasoles universales por tallas y otros a medida. Compara el ancho y el alto con tu parabrisas y fíjate en el hueco del espejo, donde suelen ir la cámara y los sensores.",
    dificultad: "Fácil, sin herramientas",
    pasos: ["Abre el parasol contra el parabrisas.", "Bájalo sobre el salpicadero y sujétalo con los parasoles del coche.", "Ciérralo y guárdalo en su funda."],
    queMirar: ["Medidas frente a tu parabrisas.", "Hueco para el espejo y la cámara.", "Cómo se guarda: en la puerta, bajo el asiento o en el maletero."],
    preguntas: [{ pregunta: "¿De paraguas o plegable?", respuesta: "El de paraguas se pone y se quita antes y ocupa poco; el plegable suele cubrir mejor los bordes. Elige según el tiempo que dejes el coche al sol." }],
    relacionadas: ["protectores-pantalla", "organizadores-consola", "soportes-movil"],
    guias: ["regalos-para-coche-electrico"],
  },
  maletero: {
    titulo: "Organizador y bandeja de maletero para coche eléctrico",
    descripcion: "Bandejas de maletero a medida y organizadores plegables: cómo aprovechar el maletero de tu eléctrico y llevar los cables de carga ordenados.",
    queEs: [
      "En esta categoría hay dos cosas: bandejas o alfombrillas de maletero cortadas a medida de cada modelo, y organizadores plegables universales con compartimentos.",
      "En muchos eléctricos el maletero tiene doble fondo y debajo va el cable de carga. Una buena bandeja protege el piso y un organizador evita que la compra vaya rodando.",
    ],
    paraQue: ["Proteger el piso del maletero de golpes, agua y barro.", "Llevar la compra, el cable de carga y el kit de emergencia separados.", "Plegarlo cuando necesitas todo el espacio."],
    compatibilidad: "Las bandejas van a medida: mira el modelo, los años y si son para el piso alto o el bajo del maletero. Los organizadores plegables valen para cualquier coche si caben las medidas.",
    dificultad: "Fácil, sin herramientas",
    pasos: ["Vacía el maletero y mide el hueco.", "Coloca la bandeja ajustándola a los bordes.", "Pon el organizador donde no tape los anclajes ni el acceso al doble fondo."],
    queMirar: ["Piso alto o bajo y modelo exacto (para las bandejas).", "Medidas y litros (para los organizadores).", "Base antideslizante o velcro.", "Si se pliega para guardarlo."],
    preguntas: [
      { pregunta: "¿Dónde llevo el cable de carga?", respuesta: "Si tu coche tiene doble fondo o frunk, ahí. Si no, en su bolsa dentro de un organizador para que no se mueva." },
      { pregunta: "¿La bandeja vale para el piso bajo y el alto?", respuesta: "Depende de la ficha: muchas indican uno solo. Compruébalo antes de comprar." },
    ],
    relacionadas: ["alfombrillas", "cables-tipo-2", "aspiradores-coche"],
    guias: ["organizar-maletero-coche-electrico", "primeros-accesorios-coche-electrico"],
  },
  "aspiradores-coche": {
    titulo: "Aspirador de coche sin cable: cuál comprar",
    descripcion: "Aspiradores de mano sin cable para el coche: succión, batería, accesorios y qué mirar antes de comprar.",
    queEs: ["Son aspiradores pequeños de batería pensados para el coche, con boquillas para rincones, asientos y moqueta. Algunos también soplan aire."],
    paraQue: ["Quitar migas, arena y pelos en un par de minutos.", "Limpiar huecos de la consola y los asientos.", "Mantener el coche limpio sin ir a una gasolinera."],
    compatibilidad: "Valen para cualquier coche. Fíjate en cómo se cargan: si es por USB-C, puedes cargarlo con el propio coche o con el cargador del móvil.",
    dificultad: "Ninguna",
    pasos: ["Cárgalo del todo antes del primer uso.", "Empieza por arriba (asientos) y termina por el suelo.", "Vacía y limpia el filtro después de cada uso."],
    queMirar: ["Succión (en pascales o vatios, según el vendedor).", "Autonomía y tiempo de carga.", "Boquillas incluidas.", "Filtro lavable y facilidad para vaciarlo."],
    preguntas: [{ pregunta: "¿Basta con uno pequeño?", respuesta: "Para un repaso rápido sí. Para pelos de mascota o arena incrustada, busca más succión y un cepillo." }],
    relacionadas: ["alfombrillas", "maletero", "parasoles"],
    guias: ["regalos-para-coche-electrico", "accesorios-baratos-coche-electrico"],
  },
  "balizas-v16": {
    titulo: "Baliza V16 conectada: cuál comprar y qué debe cumplir",
    descripcion: "Balizas V16 conectadas a la DGT 3.0: qué exige la norma en España, qué mirar antes de comprar y cómo se usan.",
    queEs: [
      "Es una luz de emergencia amarilla que se coloca en el techo del coche sin salir a la carretera. Las conectadas envían tu posición a la plataforma DGT 3.0 para avisar a otros conductores.",
      "Desde el 1 de enero de 2026, en España la V16 conectada sustituye a los triángulos de emergencia.",
    ],
    paraQue: ["Señalizar una avería o un accidente sin bajarte del coche.", "Avisar de tu posición a la DGT y a los navegadores.", "Cumplir la norma vigente en España."],
    compatibilidad: "Vale para cualquier coche: se pega al techo con imán. Si tu coche tiene el techo de cristal o de aluminio, el imán no agarra; colócala por la ventanilla en lo más alto posible.",
    dificultad: "Ninguna",
    pasos: ["Enciende las luces de emergencia.", "Enciende la baliza y colócala en el techo sacando el brazo por la ventanilla.", "Sal del coche por el lado contrario al tráfico y ponte a salvo tras la barrera, con el chaleco puesto."],
    aviso: "Comprueba que la baliza sea conectada y esté homologada. Las V16 que solo dan luz, sin conexión, ya no valen como sustituto de los triángulos.",
    queMirar: ["Que sea conectada (geolocalizada) y homologada.", "Cuántos años de conexión incluye.", "Tipo de pila o batería y si hay que cambiarla.", "Imán fuerte y funda para guardarla."],
    preguntas: [
      { pregunta: "¿Es obligatoria?", respuesta: "Desde el 1 de enero de 2026, en España los triángulos se sustituyen por la V16 conectada. Si aún no la tienes, es la compra de seguridad prioritaria." },
      { pregunta: "¿Qué pasa si el techo no es metálico?", respuesta: "El imán no se sujeta. Sujétala desde la ventanilla en la parte más alta que puedas, sin salir a la calzada." },
    ],
    relacionadas: ["infladores-neumaticos", "camaras-coche", "cables-tipo-2"],
    guias: ["kit-emergencia-coche-electrico", "regalos-para-coche-electrico"],
  },
  "infladores-neumaticos": {
    titulo: "Inflador de neumáticos portátil: cuál comprar para tu eléctrico",
    descripcion: "Infladores portátiles de batería o de mechero: presión, parada automática, boquillas y por qué son útiles en un coche eléctrico.",
    queEs: ["Es un compresor pequeño que infla las ruedas a la presión que eliges y se para solo. Los hay de batería, que no necesitan cable, y de mechero, que funcionan con la toma de 12 V."],
    paraQue: ["Revisar la presión en casa sin ir a la gasolinera.", "Salir del paso con un pinchazo lento.", "Inflar bicicletas, balones y colchones."],
    compatibilidad: "Valen para cualquier coche. En un eléctrico tiene doble sentido: muchos no llevan rueda de repuesto y una presión baja aumenta el consumo y reduce la autonomía.",
    dificultad: "Fácil",
    pasos: ["Mira en el marco de la puerta del conductor la presión recomendada para tu coche.", "Enrosca la boquilla en la válvula y elige la presión.", "Pulsa iniciar: se parará al llegar. Repite en cada rueda con los neumáticos fríos."],
    queMirar: ["Batería o mechero.", "Parada automática a la presión elegida.", "Pantalla legible y linterna.", "Boquillas para otros usos y bolsa de transporte."],
    preguntas: [{ pregunta: "¿Cada cuánto reviso la presión?", respuesta: "Una vez al mes y antes de un viaje largo, con las ruedas frías. La presión correcta está en el marco de la puerta o en el manual." }],
    relacionadas: ["balizas-v16", "camaras-coche", "maletero"],
    guias: ["kit-emergencia-coche-electrico", "regalos-para-coche-electrico"],
  },
  "camaras-coche": {
    titulo: "Cámara para coche (dashcam): cuál comprar",
    descripcion: "Dashcams delanteras y traseras: resolución, modo aparcamiento, alimentación y qué mirar antes de comprar una cámara para el coche.",
    queEs: ["Es una cámara pequeña que se pega al parabrisas y graba la carretera en bucle. Algunas añaden una cámara trasera o graban cuando detectan un golpe con el coche aparcado."],
    paraQue: ["Tener una prueba en caso de accidente.", "Grabar golpes con el coche aparcado (con modo aparcamiento).", "Grabar viajes."],
    compatibilidad: "Valen para cualquier coche. Fíjate en la alimentación: por la toma de 12 V es lo más fácil; para el modo aparcamiento suele hacer falta un kit conectado a la caja de fusibles.",
    dificultad: "Fácil por mechero; con kit de fusibles, mejor un taller",
    pasos: ["Colócala detrás del espejo, sin tapar la vista ni los sensores del parabrisas.", "Pasa el cable por el borde del techo y el pilar hasta la toma.", "Formatea la tarjeta de memoria en la propia cámara."],
    queMirar: ["Resolución y calidad de noche.", "Si graba delante y detrás.", "Modo aparcamiento y cómo se alimenta.", "Si incluye tarjeta de memoria y cuál admite.", "App o wifi para descargar los vídeos."],
    preguntas: [{ pregunta: "¿Es legal grabar con una dashcam?", respuesta: "Llevarla es legal. Usar o difundir las imágenes tiene límites por la protección de datos: como prueba ante la aseguradora o un juez suele aceptarse, pero no publiques matrículas ni caras." }],
    relacionadas: ["balizas-v16", "soportes-movil", "cargadores-usb-coche"],
    guias: ["kit-emergencia-coche-electrico"],
  },
};

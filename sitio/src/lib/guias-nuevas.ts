import type { PreguntaFrecuente } from "@/core";
import type { Guia } from "./guias";

/**
 * Guías informativas pensadas para búsquedas reales (16/12/2026). Programadas con `publicar` (ver calendario.ts).
 * Solo consejos generales verdaderos para cualquier eléctrico; nada de cifras de un modelo concreto ni precios escritos a mano:
 * los productos y precios de cada bloque salen del catálogo en cada build.
 */

const AFILIADO: PreguntaFrecuente = {
  pregunta: "¿Los enlaces son de afiliado?",
  respuesta:
    "Sí. Si compras desde uno de nuestros enlaces, Amazon nos paga una pequeña comisión y a ti no te cuesta nada más. Los productos se eligen por el catálogo y el precio, no por la comisión.",
};

export const GUIAS_NUEVAS: Guia[] = [
  {
    slug: "baliza-v16-obligatoria",
    publicar: "2026-12-16",
    titulo: "Baliza V16 obligatoria: qué dice la norma y cuál comprar",
    h1: "Baliza V16 obligatoria: lo que tienes que saber",
    descripcion: "Desde el 1 de enero de 2026 la baliza V16 conectada sustituye a los triángulos. Qué tiene que cumplir, cómo se usa, qué pasa con la V16 antigua y precios en Amazon.es.",
    resumen: "Qué exige la norma desde 2026, cómo se usa y qué mirar al comprarla.",
    tituloLista: "Qué tiene que cumplir tu baliza",
    intro: [
      "Desde el 1 de enero de 2026, cuando tu coche se queda parado en la calzada o el arcén, la forma de señalizarlo en España es la baliza V16 conectada: una luz amarilla que se pone en el punto más alto del coche y que envía su posición a la plataforma DGT 3.0. Los triángulos dejan de ser el dispositivo de preseñalización.",
      "La gran ventaja es que no hace falta caminar por el arcén para colocar nada: se saca la mano por la ventanilla y se pone en el techo. Es igual para un eléctrico que para un coche de combustión.",
    ],
    aviso: "Las V16 sin conexión que se vendían antes no valen desde 2026: tiene que ser una V16 conectada y homologada.",
    comoElegir: [
      "Que sea V16 conectada a la DGT 3.0 y homologada: la ficha y la caja deben indicarlo, con su número de certificación.",
      "Que incluya la conexión de datos durante años: muchas fichas anuncian hasta qué año (por ejemplo, 2038). No debe haber cuotas.",
      "Sujeción: el imán solo agarra en techos de acero. Si tu coche tiene techo de cristal o aluminio, busca otra sujeción o colócala en la parte más alta posible.",
      "Llévala a mano (guantera o puerta), no en el maletero, y revisa de vez en cuando la pila o la batería.",
      "Si en casa hay dos coches, el pack de dos suele salir más barato por unidad.",
    ],
    bloques: [
      { titulo: "Balizas V16 conectadas por menos de 15 €", categoria: "emergencia", maxEuros: 15, orden: "barato" },
      { titulo: "Todas las balizas V16 del catálogo", categoria: "emergencia" },
      { titulo: "Para completar el kit: inflador y martillo", buscar: "inflador|martillo" },
    ],
    lecturas: ["/mejores/mejores-balizas-v16-conectadas", "/mejores/mejores-balizas-v16-baratas", "/guias/kit-emergencia-coche-electrico"],
    fuentes: [
      { texto: "DGT: dispositivos de preseñalización V16", url: "https://www.dgt.es/muevete-con-seguridad/tecnologia-e-innovacion-en-carretera/Dispositivos-de-presenalizacion-V16/" },
      { texto: "BOE: Real Decreto 159/2021, de servicios de auxilio en las vías públicas", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2021-4194" },
    ],
    preguntas: [
      { pregunta: "¿Desde cuándo es obligatoria la baliza V16 conectada?", respuesta: "Desde el 1 de enero de 2026. Desde ese día es el dispositivo para preseñalizar un vehículo parado en la vía en España." },
      { pregunta: "¿Me vale la V16 que compré hace años?", respuesta: "Solo si es de las conectadas a la DGT 3.0. Las V16 sin conexión que se vendían antes podían usarse hasta el 1 de enero de 2026." },
      { pregunta: "¿Tengo que pagar una cuota por la conexión?", respuesta: "No debería. Las homologadas incluyen la conexión durante años; mira en la ficha hasta qué año." },
      { pregunta: "¿Dónde se pone?", respuesta: "En la parte más alta del vehículo, normalmente el techo, sin necesidad de salir del coche si es posible." },
      AFILIADO,
    ],
  },
  {
    slug: "coche-electrico-en-invierno",
    publicar: "2026-12-16",
    titulo: "Coche eléctrico en invierno: autonomía, carga y consejos",
    h1: "Coche eléctrico en invierno: cómo perder menos autonomía",
    descripcion: "Por qué baja la autonomía con el frío, cómo preclimatizar, cargar y cuidar los neumáticos de tu eléctrico en invierno, y qué accesorios ayudan, con precios de Amazon.es.",
    resumen: "Por qué baja la autonomía con frío y qué hacer para notarlo menos.",
    tituloLista: "Consejos para el invierno",
    intro: [
      "Con frío, cualquier eléctrico recorre menos kilómetros con la misma carga. Hay dos motivos: la batería de litio rinde peor cuando está fría y la calefacción del habitáculo tira de esa misma batería. Se nota más en trayectos cortos, en los que el coche no llega a templarse.",
      "No es una avería ni se pierde capacidad para siempre: cuando vuelve el buen tiempo, la autonomía vuelve. Lo que sí puedes hacer es reducir lo que pierdes con unos cuantos hábitos.",
    ],
    comoElegir: [
      "Preclimatiza con el coche enchufado: la energía para calentar el habitáculo (y en muchos modelos la batería) sale de la red y no de la autonomía.",
      "Usa el asiento y el volante calefactados si los tienes: gastan mucho menos que calentar todo el aire del coche.",
      "Antes de una carga rápida en viaje, deja que el coche prepare la batería: muchos lo hacen solos si navegas hasta el cargador con el navegador del coche.",
      "Revisa la presión de los neumáticos: con el frío baja, y una rueda con poca presión gasta más y se desgasta antes.",
      "Si duermes en la calle, una cubierta antihielo evita gastar batería por la mañana desempañando el parabrisas.",
      "Ten en cuenta que la autonomía de la ficha está medida en condiciones suaves: en invierno planifica los viajes con margen.",
    ],
    bloques: [
      { titulo: "Cubiertas antihielo para el parabrisas", categoria: "invierno" },
      { titulo: "Infladores para revisar la presión", categoria: "infladores" },
      { titulo: "Por si falla la batería de 12 V", categoria: "arrancadores" },
    ],
    lecturas: ["/guias/presion-neumaticos-coche-electrico", "/mejores/mejores-protectores-parabrisas-antihielo", "/guias/arrancar-coche-electrico-bateria-12v", "/mejores/mejores-infladores-con-bateria"],
    preguntas: [
      { pregunta: "¿Cuánta autonomía pierde un eléctrico en invierno?", respuesta: "Depende mucho del modelo, de si tiene bomba de calor, de la temperatura y del tipo de trayecto. En trayectos cortos con mucho frío la pérdida es mayor; en autopista con el coche ya caliente, menor." },
      { pregunta: "¿Es malo cargar el coche eléctrico con frío?", respuesta: "No. Simplemente la carga rápida puede ir más lenta si la batería está fría. Cargar en casa por la noche y salir con el coche preclimatizado es la mejor combinación." },
      { pregunta: "¿Ayuda la bomba de calor?", respuesta: "Sí: calienta el habitáculo gastando menos energía que una resistencia eléctrica. Si vas a comprar un eléctrico y vives en zona fría, mira si la lleva o si es opcional." },
      AFILIADO,
    ],
  },
  {
    slug: "cargar-coche-electrico-en-enchufe-normal",
    publicar: "2026-12-17",
    titulo: "Cargar un coche eléctrico en un enchufe normal (Schuko)",
    h1: "¿Se puede cargar un coche eléctrico en un enchufe normal?",
    descripcion: "Qué necesitas para cargar tu eléctrico en un enchufe doméstico Schuko, cuánto tarda, qué riesgos hay y cuándo compensa instalar un punto de carga, con precios de Amazon.es.",
    resumen: "Sí, pero despacio y con la instalación en buen estado: lo que hay que saber.",
    tituloLista: "Antes de enchufarlo",
    intro: [
      "Sí: con un cargador portátil (también llamado cable de modo 2), que lleva una caja de control en medio, se puede cargar en un enchufe Schuko de casa o del garaje. Es la forma más lenta de cargar, pero para mucha gente que hace pocos kilómetros al día es suficiente cargando por la noche.",
      "La clave es que un enchufe doméstico no está pensado para dar mucha potencia durante horas. Por eso estos cargadores permiten bajar los amperios, y por eso conviene que un electricista revise la toma y la línea si vas a cargar a menudo.",
    ],
    aviso: "Nunca uses alargadores ni regletas para cargar el coche: se calientan y son un riesgo de incendio.",
    comoElegir: [
      "Usa un cargador portátil de modo 2 con caja de control y protección; no cables caseros ni adaptadores.",
      "Empieza con la intensidad más baja que te sirva (muchos permiten elegir entre 6 y 16 A) y súbela solo si la instalación lo permite.",
      "La potencia en un Schuko ronda los 2,3 kW a 10 A y como mucho 3,7 kW a 16 A, así que una batería de 50 kWh tardaría más de 13 horas en cargarse de cero a lleno.",
      "Comprueba que el enchufe no se calienta durante la carga. Si se calienta, se decolora o huele, deja de usarlo y llama a un electricista.",
      "Si vas a cargar a diario, valora instalar un punto de carga (wallbox) con su propia línea: es más rápido y más seguro.",
    ],
    bloques: [
      { titulo: "Cargadores portátiles para enchufe doméstico", categoria: "carga", buscar: "schuko|enchufe|modo 2" },
      { titulo: "Cables Tipo 2 para cargar fuera de casa", categoria: "carga", buscar: "tipo 2" },
      { titulo: "Bolsas para guardar el cable", categoria: "accesorios-carga" },
    ],
    lecturas: ["/calculadora-carga-coche-electrico", "/guias/cuanto-tarda-en-cargar-un-coche-electrico", "/guias/cable-tipo-2-cual-comprar", "/mejores/mejores-cables-de-carga-tipo-2", "/mejores/mejores-bolsas-para-cable-de-carga"],
    preguntas: [
      { pregunta: "¿Cuánto tarda en cargar un coche eléctrico en un enchufe normal?", respuesta: "Divide los kWh que quieres meter entre la potencia: a unos 2,3 kW, recargar 30 kWh lleva unas 13 horas. En la práctica tarda algo más por las pérdidas de la carga." },
      { pregunta: "¿Es peligroso cargar en un Schuko?", respuesta: "Con un cargador homologado, sin alargadores y en una instalación en buen estado, se usa a diario. El riesgo está en enchufes viejos, líneas finas o regletas: si dudas, que lo revise un electricista." },
      { pregunta: "¿Sirve el cable Tipo 2 para enchufarlo en casa?", respuesta: "No. El cable Tipo 2 a Tipo 2 es para puntos de carga. Para un enchufe doméstico necesitas un cargador portátil con clavija Schuko." },
      AFILIADO,
    ],
  },
  {
    slug: "cuanto-tarda-en-cargar-un-coche-electrico",
    publicar: "2026-12-19",
    titulo: "¿Cuánto tarda en cargar un coche eléctrico? Cálculo fácil",
    h1: "Cuánto tarda en cargar un coche eléctrico",
    descripcion: "Cómo calcular el tiempo de carga de tu eléctrico en un enchufe, un wallbox o un cargador rápido: la fórmula, ejemplos y por qué la carga se frena al final.",
    resumen: "La fórmula para calcularlo y por qué la carga rápida se frena a partir del 80 %.",
    tituloLista: "Lo que decide el tiempo de carga",
    intro: [
      "La cuenta básica es sencilla: horas = kWh que quieres cargar ÷ kW de potencia de carga. Si quieres meter 40 kWh y cargas a 7,4 kW, son unas 5 horas y media. A eso hay que sumar algo por las pérdidas, que en corriente alterna suelen ser de alrededor de un 10 %.",
      "Lo que no es tan obvio es qué potencia usas de verdad. Manda siempre el más lento de los tres: el punto de carga, el cable y lo que admite tu coche.",
    ],
    comoElegir: [
      "En alterna (casa, wallbox, postes de la calle) el límite suele ser el cargador de a bordo del coche: muchos admiten 7,4 kW en monofásico u 11 kW en trifásico. Míralo en la ficha técnica de tu modelo.",
      "Un enchufe Schuko da unos 2,3 kW; un wallbox monofásico, hasta 7,4 kW; uno trifásico, 11 o 22 kW si el coche los admite.",
      "En continua (cargadores rápidos) la potencia máxima solo se alcanza un rato: a partir de un 80 % aproximadamente, la carga se frena mucho para proteger la batería. Por eso en viaje suele compensar cargar del 10 al 80 %.",
      "Con frío, la carga rápida va más lenta si la batería no está templada.",
      "Un cable de más potencia que tu coche no acelera la carga: solo marca un límite superior.",
    ],
    bloques: [
      { titulo: "Cables Tipo 2 para postes y wallbox", categoria: "carga" },
      { titulo: "Para tener el cable siempre ordenado", categoria: "accesorios-carga" },
    ],
    lecturas: ["/calculadora-carga-coche-electrico", "/guias/cargar-coche-electrico-en-enchufe-normal", "/guias/cable-tipo-2-cual-comprar", "/mejores/mejores-cables-tipo-2-22-kw", "/guias/coche-electrico-en-invierno"],
    preguntas: [
      { pregunta: "¿Cuánto tarda en cargar un coche eléctrico en casa?", respuesta: "Con un wallbox de 7,4 kW, una batería de 50 kWh pasa de casi vacía a llena en unas 7-8 horas. En un enchufe normal, más del doble." },
      { pregunta: "¿Por qué la carga rápida se vuelve lenta al final?", respuesta: "El coche reduce la potencia a medida que la batería se llena para no dañarla. Del 80 % al 100 % puede tardar casi lo mismo que del 10 % al 80 %." },
      { pregunta: "¿Cargar a 22 kW es más rápido en cualquier coche?", respuesta: "Solo si su cargador de a bordo admite 22 kW en alterna, algo poco habitual. Si admite 11 kW, cargará a 11 kW aunque el poste dé más." },
      AFILIADO,
    ],
  },
  {
    slug: "presion-neumaticos-coche-electrico",
    publicar: "2026-12-21",
    titulo: "Presión de los neumáticos en un coche eléctrico: cuál y cómo",
    h1: "Presión de los neumáticos de tu eléctrico: dónde mirarla y cómo revisarla",
    descripcion: "Dónde encontrar la presión correcta de los neumáticos de tu coche eléctrico, cada cuánto revisarla, por qué influye en la autonomía y qué inflador portátil comprar.",
    resumen: "Dónde mirar la presión correcta, cada cuánto revisarla y por qué importa en un eléctrico.",
    tituloLista: "Cómo revisarla bien",
    intro: [
      "Un eléctrico pesa más que un coche de combustión del mismo tamaño por la batería, y eso hace que la presión de los neumáticos importe todavía más: con poca presión la rueda se deforma, gasta más energía al rodar y se desgasta antes.",
      "La presión correcta no es una cifra universal. La da el fabricante para tu modelo y tu medida de rueda, y suele cambiar según vayas con poca carga o con el coche lleno.",
    ],
    comoElegir: [
      "Busca la presión en la etiqueta del marco de la puerta del conductor o en el manual. Usa la del fabricante, no la máxima que pone en el flanco del neumático.",
      "Mide con las ruedas en frío, antes de conducir o tras un trayecto corto: en caliente la lectura sale más alta.",
      "Revísala al menos una vez al mes y antes de un viaje largo, y súbela a la presión de carga si vas con el coche lleno.",
      "Con el frío del invierno la presión baja; como regla aproximada, alrededor de 0,1 bar por cada 10 °C.",
      "Muchos eléctricos no llevan rueda de repuesto, solo un kit antipinchazos: un inflador portátil en el maletero da tranquilidad.",
    ],
    bloques: [
      { titulo: "Infladores portátiles con batería", categoria: "infladores", buscar: "inal[aá]mbric|mah|recargable" },
      { titulo: "Infladores por menos de 25 €", categoria: "infladores", maxEuros: 25, orden: "barato" },
    ],
    lecturas: ["/mejores/mejores-infladores-de-neumaticos", "/mejores/mejores-infladores-con-bateria", "/mejores/mejores-infladores-baratos", "/guias/coche-electrico-en-invierno"],
    preguntas: [
      { pregunta: "¿Qué presión llevan los neumáticos de un coche eléctrico?", respuesta: "La que indica el fabricante para tu modelo y medida de rueda, en la etiqueta del marco de la puerta o en el manual. Suele estar entre 2,3 y 2,9 bar, pero mira la tuya." },
      { pregunta: "¿Llevar más presión da más autonomía?", respuesta: "Ir por debajo de la presión recomendada sí resta autonomía. Pasarse por encima de lo que indica el fabricante empeora el agarre y la frenada: no compensa." },
      { pregunta: "¿Avisa el coche si baja la presión?", respuesta: "Los coches nuevos llevan un sistema de control de presión que avisa cuando baja bastante, pero no sustituye a revisarla con un manómetro de vez en cuando." },
      AFILIADO,
    ],
  },
  {
    slug: "arrancar-coche-electrico-bateria-12v",
    publicar: "2026-12-23",
    titulo: "Coche eléctrico que no arranca: la batería de 12 V",
    h1: "Mi coche eléctrico no arranca: la batería de 12 V",
    descripcion: "Por qué un coche eléctrico con la batería grande cargada puede no encender: la batería auxiliar de 12 V. Cómo evitarlo, cómo usar un arrancador y qué no hacer.",
    resumen: "Por qué puede no encender con la batería cargada y cómo salir del paso.",
    tituloLista: "Qué hacer y qué no",
    intro: [
      "Casi todos los coches eléctricos tienen, además de la batería grande que mueve el coche, una batería pequeña de 12 V que alimenta la electrónica, los cierres y los sistemas que ponen el coche en marcha. Si esa batería se descarga, el coche puede no encender aunque la batería principal esté llena.",
      "Pasa sobre todo cuando el coche pasa muchos días parado, en invierno o cuando hay algo que consume con el coche apagado, como una dashcam en modo aparcamiento.",
    ],
    aviso: "Antes de usar pinzas o un arrancador, mira en el manual de tu coche dónde están los puntos de conexión para la batería de 12 V y si el fabricante lo permite.",
    comoElegir: [
      "Consulta el manual: muchos eléctricos tienen puntos específicos para conectar pinzas, a veces bajo el capó delantero y no junto a la batería.",
      "Un arrancador portátil de litio sirve para dar el empujón a la batería de 12 V; no carga la batería de tracción.",
      "No uses tu eléctrico para arrancar otro coche salvo que el manual lo permita expresamente: muchos fabricantes lo desaconsejan.",
      "Si el coche va a estar parado semanas, déjalo enchufado si tu modelo mantiene la batería de 12 V mientras carga, o revisa qué recomienda el fabricante.",
      "Si se descarga a menudo, puede que la batería de 12 V esté al final de su vida: que la revisen en el taller.",
    ],
    bloques: [
      { titulo: "Arrancadores de batería portátiles", categoria: "arrancadores" },
      { titulo: "Arrancadores con compresor incluido", categoria: "arrancadores", buscar: "compresor|inflador" },
    ],
    lecturas: ["/mejores/mejores-arrancadores-de-bateria", "/guias/coche-electrico-en-invierno", "/guias/kit-emergencia-coche-electrico", "/mejores/mejores-dashcam-para-coche"],
    preguntas: [
      { pregunta: "¿Un coche eléctrico tiene batería de 12 V?", respuesta: "La gran mayoría sí. Alimenta la electrónica y es la que permite encender el coche; la batería de tracción se conecta después." },
      { pregunta: "¿Sirve un arrancador normal en un eléctrico?", respuesta: "Para la batería de 12 V, en general sí, conectándolo donde indique el manual. La potencia de arranque que anuncian está pensada para motores de combustión, así que en un eléctrico va sobrado." },
      { pregunta: "¿Puedo arrancar otro coche con mi eléctrico?", respuesta: "Solo si tu manual lo permite. Muchos fabricantes lo desaconsejan porque el sistema de 12 V del eléctrico no está pensado para dar picos de corriente a otro coche." },
      AFILIADO,
    ],
  },
  {
    slug: "dashcam-legal-en-espana",
    publicar: "2026-12-26",
    titulo: "¿Es legal llevar una dashcam en España? Lo que puedes y no",
    h1: "¿Es legal llevar una dashcam en el coche en España?",
    descripcion: "Qué puedes hacer con una cámara de coche en España: grabar, usarla como prueba, publicar vídeos y dónde colocarla, más qué dashcam comprar con precio de Amazon.es.",
    resumen: "Grabar sí; publicar vídeos con personas o matrículas, con cuidado.",
    tituloLista: "Para usarla sin problemas",
    intro: [
      "Llevar una dashcam y grabar para uso personal está permitido en España. Lo delicado no es grabar, sino lo que haces después con las imágenes: dárselas a la policía, a tu aseguradora o a un juez tras un accidente es un uso razonable; subirlas a redes con caras o matrículas reconocibles puede chocar con la protección de datos.",
      "Como prueba, una grabación no gana un juicio por sí sola: la valora quien decide, junto con el resto de pruebas. Pero puede ayudar mucho a explicar qué pasó.",
    ],
    comoElegir: [
      "Colócala donde no tape el campo de visión del conductor, normalmente detrás del retrovisor interior.",
      "No la manejes mientras conduces: configúrala antes de salir.",
      "Si compartes un vídeo, pixela caras y matrículas que no sean necesarias.",
      "Guarda el clip del incidente (muchas lo hacen solas con el sensor G) y no lo edites si vas a usarlo como prueba.",
      "Si usas el modo aparcamiento, recuerda que puede grabar a personas que pasan junto al coche; úsalo con mesura.",
    ],
    bloques: [
      { titulo: "Dashcam con cámara trasera", categoria: "camaras", buscar: "delantera y trasera|4k\\s?\\+|doble lente|dual" },
      { titulo: "Dashcam por menos de 50 €", categoria: "camaras", maxEuros: 50, orden: "barato" },
    ],
    lecturas: ["/mejores/mejores-dashcam-para-coche", "/mejores/mejores-dashcam-delantera-y-trasera", "/mejores/mejores-dashcam-4k", "/mejores/mejores-dashcam-baratas"],
    preguntas: [
      { pregunta: "¿Puede multarme la DGT por llevar dashcam?", respuesta: "Llevarla no está prohibido. Sí puede haber problema si tapa la visión del conductor o si la manipulas mientras conduces." },
      { pregunta: "¿Sirve el vídeo de la dashcam como prueba en un accidente?", respuesta: "Puede aportarse a la aseguradora o en un procedimiento. Lo valoran junto con el resto de pruebas; conviene guardar el archivo original sin editar." },
      { pregunta: "¿Puedo subir el vídeo a redes sociales?", respuesta: "Si aparecen personas o matrículas identificables, puedes estar tratando datos personales de terceros. Lo prudente es pixelarlas o no publicarlo." },
      AFILIADO,
    ],
  },
  {
    slug: "viajar-con-perro-en-coche-electrico",
    publicar: "2026-12-28",
    titulo: "Viajar con perro en coche eléctrico: cómo llevarlo bien",
    h1: "Viajar con perro en coche: cómo llevarlo seguro y sin ensuciar",
    descripcion: "Cómo llevar a tu perro en el coche eléctrico: dónde ponerlo, cómo sujetarlo, el modo perro de algunos eléctricos y qué fundas y protectores comprar, con precios de Amazon.es.",
    resumen: "Sujeción, dónde ponerlo y cómo proteger los asientos.",
    tituloLista: "Antes de salir con tu perro",
    intro: [
      "Un perro suelto en el coche puede distraer al conductor y, en una frenada fuerte, salir despedido. Las normas de tráfico exigen que el conductor mantenga la libertad de movimientos y que lo que lleva dentro no le estorbe, y la DGT recomienda llevar a los animales sujetos: con arnés enganchado al cinturón, en un transportín o detrás de una rejilla en el maletero.",
      "Los eléctricos tienen una ventaja para las paradas cortas: muchos permiten dejar el climatizador encendido con el coche parado sin el motor en marcha, y algunos tienen un modo específico para mascotas. Aun así, no dejes a tu perro solo en el coche con calor.",
    ],
    comoElegir: [
      "Sujeción: arnés con enganche al cinturón (nunca al collar), transportín bien sujeto o rejilla separadora en el maletero.",
      "Una funda para el asiento trasero o tipo hamaca protege de pelos, barro y arañazos y evita que el perro caiga al hueco de los pies.",
      "Haz paradas para que beba y se mueva en viajes largos; en un eléctrico puedes aprovechar las paradas de carga.",
      "Si tu coche tiene modo perro o mantiene la climatización con el coche parado, aprende a usarlo antes de necesitarlo.",
      "Lleva un aspirador de mano para los pelos: se carga por USB y lo usas en el propio coche.",
    ],
    bloques: [
      { titulo: "Fundas para perro en el asiento trasero", categoria: "mascotas" },
      { titulo: "Aspiradores para los pelos", categoria: "aspiradores" },
    ],
    lecturas: ["/mejores/mejores-fundas-para-perro-coche", "/mejores/mejores-aspiradores-de-coche", "/mejores/mejores-fundas-de-asiento-para-coche"],
    preguntas: [
      { pregunta: "¿Es obligatorio llevar al perro atado en el coche?", respuesta: "La norma exige que el conductor no tenga estorbos ni distracciones y la DGT recomienda llevarlo sujeto. Un perro suelto que molesta al conductor puede acarrear una multa." },
      { pregunta: "¿Dónde va más seguro el perro?", respuesta: "Un perro pequeño, en transportín sujeto en el suelo de atrás o con el cinturón; uno grande, en el maletero con rejilla o en el asiento trasero con arnés enganchado al cinturón." },
      { pregunta: "¿Puedo dejar al perro en el coche eléctrico con el aire puesto?", respuesta: "Muchos eléctricos lo permiten durante un rato y algunos tienen un modo para mascotas. Es una ayuda para paradas cortas, no para dejarlo solo mucho tiempo." },
      AFILIADO,
    ],
  },
];

import { FICHA_POR_ID, mayor, maleteroMayor, num, type FichaCoche } from "./fichas";

/**
 * Comparativas entre coches (23/12/2026): solo parejas que salen en el autocompletado de Google
 * (datos/busquedas-google.json). El veredicto está escrito a mano a partir de las dos fichas: si cambia un dato, revísalo.
 */
export interface Duelo {
  a: string;
  b: string;
  veredicto: string;
}

export const DUELOS: Duelo[] = [
  { a: "byd-dolphin-surf", b: "renault-5-e-tech", veredicto: "El Dolphin Surf es más estrecho y se aparca mejor, pero es de cuatro plazas y no tiene bomba de calor. El Renault 5 da cinco plazas, más autonomía con la batería grande y bomba de calor de serie. En maletero están casi igual." },
  { a: "byd-dolphin-surf", b: "geely-e2", veredicto: "El Geely E2 es algo más largo y a cambio da cinco plazas, más maletero y un hueco delantero. El Dolphin Surf gana en la carga en postes: admite 11 kW en trifásico y el E2 se queda en 6,6 kW. Ninguno de los dos tiene bomba de calor." },
  { a: "byd-dolphin-surf", b: "citroen-e-c3", veredicto: "Miden y cargan equipaje casi lo mismo. El ë-C3 tiene cinco plazas y raíles en el techo; el Dolphin Surf tiene cuatro, pero puede dar corriente a otros aparatos (V2L) y carga más rápido en un punto trifásico." },
  { a: "leapmotor-t03", b: "byd-dolphin-surf", veredicto: "El T03 es el más corto y el que mejor cabe en cualquier hueco, con 210 litros de maletero. El Dolphin Surf es la opción si sales a menudo de la ciudad: con la batería de 43,2 kWh llega más lejos, y tiene casi 100 litros más de maletero." },
  { a: "kia-ev3", b: "byd-atto-2", veredicto: "Miden prácticamente lo mismo de largo. El EV3 Long Range llega bastante más lejos con una carga; el Atto 2 trae la bomba de calor de serie y tiene ISOFIX en tres asientos. En maletero, el EV3 y el Atto 2 de 64,8 kWh están casi empatados." },
  { a: "byd-atto-2", b: "byd-atto-3", veredicto: "El Atto 3 es unos 15 cm más largo. Si comparas las versiones con más batería, el Atto 3 Evo gana en autonomía, en carga rápida y en peso de remolque. El Atto 2 compensa si aparcas en la calle o en una plaza justa." },
  { a: "leapmotor-b10", b: "byd-atto-2", veredicto: "El B10 es unos 20 cm más largo y tiene una batería algo mayor; el Atto 2 es más corto y en su versión de 64,8 kWh tiene más maletero con los asientos puestos. Los dos llevan bomba de calor de serie y V2L." },
  { a: "kia-ev3", b: "skoda-elroq", veredicto: "Con sus baterías grandes hacen casi los mismos kilómetros. El Elroq es más largo, tiene algo más de maletero, ISOFIX en tres asientos y remolca más. El EV3 es más corto y más fácil de aparcar." },
  { a: "kia-ev2", b: "kia-ev3", veredicto: "El EV2 es 24 cm más corto: es el de ciudad. El EV3 tiene unos 100 litros más de maletero y en su versión Long Range llega bastante más lejos. En los dos, la bomba de calor depende de la versión." },
  { a: "kia-ev3", b: "byd-atto-3", veredicto: "El EV3 Long Range hace más kilómetros por carga y es más corto. El Atto 3 Evo admite bastante más potencia en carga rápida, tiene un maletero delantero de 101 litros y trae la bomba de calor de serie." },
  { a: "kia-ev3", b: "toyota-c-hr", veredicto: "Con la batería grande están cerca en autonomía. El Toyota es más largo y aun así tiene menos maletero; a cambio trae la bomba de calor de serie y una garantía de batería más larga. El EV3 tiene raíles en el techo." },
  { a: "leapmotor-b10", b: "leapmotor-b05", veredicto: "Comparten distancia entre ejes, así que la diferencia está arriba y atrás: el B10 es más alto y tiene más maletero, y el B05 es más bajo y llega un poco más lejos con una batería parecida. Si remolcas algo, el B05 queda descartado." },
  { a: "deepal-s05", b: "xpeng-g6", veredicto: "El G6 es más grande y destaca en carga rápida: admite más del doble de potencia de pico que el S05. El Deepal responde con un maletero delantero de 159 litros e ISOFIX en tres asientos, y ocupa 16 cm menos." },
  { a: "deepal-s05", b: "leapmotor-b10", veredicto: "El S05 suma más espacio de carga si cuentas su maletero delantero de 159 litros y puede remolcar 1.600 kg. El B10 es unos 8 cm más corto y admite carga en el techo, algo que la ficha del S05 no recoge." },
  { a: "geely-e2", b: "leapmotor-b05", veredicto: "El E2 es casi 30 cm más corto y aun así tiene más maletero, además de un hueco delantero. El B05 llega más lejos, carga más rápido en cualquier punto y trae bomba de calor de serie." },
  { a: "cupra-raval", b: "renault-5-e-tech", veredicto: "El Raval tiene unos 115 litros más de maletero y mide solo 12 cm más. En autonomía están empatados con la batería grande. El Renault 5 trae la bomba de calor de serie; en el Raval es opcional." },
  { a: "byd-atto-3", b: "leapmotor-b10", veredicto: "El Atto 3 Evo gana en autonomía, carga rápida y maletero con los asientos puestos. El B10 tiene más hueco con los asientos abatidos. Si miras un Atto 3 de 60,5 kWh, las diferencias se reducen mucho." },
  { a: "volvo-ex30", b: "kia-ev3", veredicto: "El EX30 es más corto y acelera más; el EV3 da unos 140 litros más de maletero y más autonomía con la batería grande. Si llevas familia y equipaje, el EV3 encaja mejor." },
  // Tanda del 29/12/2026: parejas del autocompletado de Google con los coches nuevos de ese día.
  { a: "byd-dolphin", b: "byd-dolphin-surf", veredicto: "El Dolphin mide 30 cm más, tiene cinco plazas, bomba de calor y más autonomía. El Dolphin Surf se aparca mejor y, para moverte por ciudad, te sobra. En maletero se llevan solo unos 40 litros." },
  { a: "byd-dolphin", b: "byd-atto-2", veredicto: "Miden casi lo mismo de largo, pero el Atto 2 es más alto y tiene unos 100 litros más de maletero. También carga más rápido en ruta y puede llevar remolque. En autonomía están empatados, y los dos traen bomba de calor." },
  { a: "byd-dolphin", b: "leapmotor-b05", veredicto: "El B05 es más largo y más ancho, llega algo más lejos y carga bastante más rápido en ruta. El maletero es igual en los dos. El Dolphin compensa si quieres un coche más corto y estrecho." },
  { a: "byd-dolphin", b: "geely-e2", veredicto: "El Dolphin llega más lejos, trae bomba de calor y carga a 11 kW en un poste, frente a 6,6 kW del E2. El Geely responde con 30 litros más de maletero y un hueco delantero de 70, en un coche más corto." },
  { a: "byd-dolphin", b: "renault-5-e-tech", veredicto: "En autonomía están casi iguales. El Dolphin mide unos 37 cm más y tiene 16 cm más entre ejes, pero el maletero es parecido. El Renault 5 se aparca mejor y puede llevar un remolque pequeño." },
  { a: "byd-dolphin", b: "dacia-spring", veredicto: "El Dolphin juega en otra liga: hace el doble de kilómetros, tiene cinco plazas y bomba de calor. El Spring es para ciudad y trayectos cortos, y es unos 43 cm más corto. En maletero están empatados." },
  { a: "byd-sealion-7", b: "xpeng-g6", veredicto: "El G6 carga mucho más rápido en ruta, llega un poco más lejos y tiene unos 50 litros más de maletero. El Sealion 7 suma un hueco delantero de 58 litros, más espacio con los asientos abatidos e ISOFIX en tres plazas." },
  { a: "byd-sealion-7", b: "byd-seal", veredicto: "El Seal es la berlina: más baja y con más autonomía por carga. El Sealion 7 es más alto, tiene más maletero y carga más rápido en ruta. Si viajas solo o en pareja, el Seal; con niños, el Sealion 7 es más cómodo." },
  { a: "kia-ev4", b: "kia-ev3", veredicto: "El EV4 es más bajo y alargado, y llega unos 50 km más lejos con la misma batería. El EV3 es más corto, más alto y tiene algo más de maletero. Comparten casi todo lo demás." },
  { a: "kia-ev4", b: "kia-ev6", veredicto: "El EV4 hace más kilómetros con una batería algo menor. El EV6 admite el doble de potencia en carga rápida, corre más y remolca más. Si haces viajes largos a menudo, el EV6; para el día a día, el EV4." },
  { a: "kia-ev4", b: "kia-ev5", veredicto: "El EV4 llega casi 100 km más lejos. El EV5 es más alto y tiene unos 130 litros más de maletero, además de un hueco delantero de 44. Autonomía o espacio: esa es la duda." },
  { a: "kia-ev4", b: "toyota-c-hr", veredicto: "El EV4 llega unos 75 km más lejos y tiene algo más de maletero. El Toyota trae la bomba de calor de serie y es más alto. En carga rápida están muy cerca." },
  { a: "kia-ev4", b: "leapmotor-b05", veredicto: "Miden lo mismo de largo. El EV4 llega bastante más lejos, tiene 90 litros más de maletero y puede remolcar. El B05 carga más rápido en ruta y trae la bomba de calor de serie." },
  { a: "kia-ev4", b: "volkswagen-id-4", veredicto: "El EV4 es más bajo y gasta menos: hace unos 55 km más. El ID.4 es más alto, tiene unos 100 litros más de maletero e ISOFIX en tres asientos. Para una familia encaja mejor el ID.4." },
  { a: "kia-ev4", b: "byd-seal", veredicto: "El EV4 es 37 cm más corto y aun así llega un poco más lejos. El Seal tiene 50 litros más de maletero, un hueco delantero de 72 y la bomba de calor de serie." },
  { a: "kia-ev5", b: "kia-ev3", veredicto: "El EV5 es 31 cm más largo y tiene unos 100 litros más de maletero. El EV3 llega más lejos con la misma batería, porque es más pequeño y ligero. Si no necesitas el hueco, el EV3 sale mejor." },
  { a: "kia-ev5", b: "kia-ev6", veredicto: "El EV5 es más cuadrado y tiene más maletero, sobre todo con los asientos abatidos. El EV6 es más bajo, llega algo más lejos y carga mucho más rápido en ruta. También remolca más." },
  { a: "kia-ev5", b: "byd-sealion-7", veredicto: "El Sealion 7 es 22 cm más largo, llega un poco más lejos y carga más rápido en ruta. El EV5 es más corto y tiene unos 45 litros más de maletero. La bomba de calor es de serie en el BYD y opcional en el Kia." },
  { a: "kia-ev6", b: "hyundai-ioniq-5", veredicto: "Son primos: misma batería y la misma carga rápida. El Ioniq 5 tiene más maletero, más hueco delantero y más distancia entre ejes. El EV6 es más bajo y corre más. Elige por espacio o por conducción." },
  { a: "kia-ev6", b: "xpeng-g6", veredicto: "El G6 carga aún más rápido en ruta y tiene unos 80 litros más de maletero. El EV6 responde con más remolque y más aceleración. En autonomía están casi iguales." },
  { a: "kia-ev6", b: "byd-sealion-7", veredicto: "Con la misma autonomía, el EV6 gasta menos batería y es más corto. El Sealion 7 tiene algo más de maletero, bomba de calor de serie e ISOFIX en tres asientos." },
  { a: "kia-ev6", b: "kia-ev3", veredicto: "El EV6 es un coche de viaje: admite el doble de potencia en carga rápida y remolca más. El EV3 es 40 cm más corto, llega un poco más lejos y tiene un maletero parecido. Para diario, el EV3 da menos guerra al aparcar." },
  { a: "hyundai-ioniq-5", b: "kia-ev3", veredicto: "En autonomía están empatados. El Ioniq 5 es 35 cm más largo, tiene más maletero y admite casi el doble de potencia en carga rápida. El EV3 cabe mejor en cualquier plaza." },
  { a: "hyundai-ioniq-5", b: "kia-ev5", veredicto: "El Ioniq 5 llega más lejos y carga mucho más rápido en ruta. El EV5 es más alto y tiene unos 45 litros más de maletero. Los dos caben en el mismo hueco: miden casi igual." },
  { a: "hyundai-inster", b: "byd-dolphin-surf", veredicto: "Los dos son de cuatro plazas y ciudad. El Inster es 16 cm más corto y 11 más estrecho, llega algo más lejos y tiene algo más de maletero. El Dolphin Surf es más ancho y tiene ISOFIX en tres asientos." },
  { a: "hyundai-inster", b: "dacia-spring", veredicto: "El Inster mide como el Spring y es más estrecho, así que se aparcan igual de bien. Pero llega mucho más lejos, carga más rápido y se puede pedir con bomba de calor. El Spring es la opción sencilla para ciudad." },
  { a: "hyundai-inster", b: "kia-ev2", veredicto: "El EV2 es 23 cm más largo, tiene cinco plazas y llega unos 60 km más lejos. El Inster es mucho más estrecho y cabe donde el otro no. En maletero están casi empatados." },
  { a: "hyundai-inster", b: "geely-e2", veredicto: "El Geely tiene cinco plazas y más sitio, pero mide 31 cm más. El Inster llega un poco más lejos con menos batería y carga a 11 kW en un poste, frente a 6,6 kW del E2." },
  { a: "hyundai-inster", b: "byd-atto-2", veredicto: "El Atto 2 es para familia: cinco plazas, 100 litros más de maletero y algo más de autonomía. El Inster es casi 50 cm más corto y 22 más estrecho. Si vives en el centro, gana el pequeño." },
  { a: "hyundai-inster", b: "renault-5-e-tech", veredicto: "El Renault 5 tiene cinco plazas, bomba de calor de serie y algo más de autonomía. El Inster es 20 cm más estrecho y tiene un poco más de maletero. Para callejear, el Inster; para todo, el Renault." },
  { a: "hyundai-inster", b: "citroen-e-c3", veredicto: "El Inster llega más lejos y carga más rápido en un punto trifásico. El ë-C3 tiene cinco plazas y es más ancho, pero no lleva bomba de calor ni da corriente a otros aparatos." },
  { a: "mg4", b: "mg4-urban", veredicto: "Se llaman casi igual y son dos coches distintos. El MG4 llega unos 90 km más lejos y carga más rápido en ruta. El Urban es más largo y tiene casi 190 litros más de maletero, con bomba de calor de serie." },
  { a: "mg4", b: "leapmotor-b05", veredicto: "El MG4 llega unos 55 km más lejos y es más corto. El B05 carga más rápido en ruta y trae la bomba de calor de serie. En maletero, el MG4 gana por poco." },
  { a: "mg4", b: "byd-dolphin", veredicto: "Miden lo mismo de largo. El MG4 llega unos 85 km más lejos, carga más rápido en ruta y puede remolcar algo. El Dolphin es más estrecho, trae bomba de calor de serie e ISOFIX en tres asientos." },
  { a: "mg4", b: "volkswagen-id-3", veredicto: "El ID.3 llega más lejos y carga algo más rápido en ruta. El MG4 admite carga en el techo y un remolque pequeño, que el ID.3 no. En maletero están empatados." },
  { a: "mg4", b: "geely-e2", veredicto: "El MG4 está pensado para salir a carretera: llega 155 km más lejos y carga mucho más rápido. El E2 es más corto y tiene un maletero parecido, más un hueco delantero de 70 litros." },
  { a: "mg4", b: "byd-dolphin-surf", veredicto: "El MG4 es un compacto de cinco plazas que llega 165 km más lejos. El Dolphin Surf es 30 cm más corto y 12 más estrecho, con cuatro plazas. Carretera o ciudad." },
  { a: "mg4", b: "dacia-spring", veredicto: "No compiten en lo mismo: el MG4 hace más del doble de kilómetros y tiene cinco plazas. El Spring mide 43 cm menos y es para moverse por ciudad." },
  { a: "mg4-urban", b: "leapmotor-b05", veredicto: "Miden lo mismo de largo. El Urban tiene mucho más maletero, unos 230 litros más. El B05 llega algo más lejos y admite el doble de potencia en carga rápida. Los dos traen bomba de calor." },
  { a: "mg4-urban", b: "byd-dolphin", veredicto: "En autonomía están empatados. El Urban es 10 cm más largo y a cambio tiene 230 litros más de maletero. El Dolphin es más estrecho y carga un poco más rápido en ruta." },
  { a: "mg4-urban", b: "geely-e2", veredicto: "El Urban llega más lejos, trae bomba de calor y tiene unos 200 litros más de maletero. El E2 es 26 cm más corto y tiene un hueco delantero para los cables." },
  { a: "mg4-urban", b: "byd-atto-2", veredicto: "El Urban gana en maletero por unos 125 litros. El Atto 2 es algo más corto, más alto, carga más rápido en ruta y tiene ISOFIX en tres asientos. En autonomía no hay diferencia." },
  { a: "renault-4-e-tech", b: "renault-5-e-tech", veredicto: "Misma base y misma batería. El Renault 4 es 22 cm más largo y tiene casi 100 litros más de maletero. El Renault 5 llega un poco más lejos y se aparca mejor." },
  { a: "peugeot-e-208", b: "renault-5-e-tech", veredicto: "El Renault 5 trae bomba de calor de serie, carga a 11 kW en un poste y puede remolcar algo. El e-208 es 6 cm más estrecho y más bajo. En autonomía y maletero están muy cerca." },
  { a: "peugeot-e-208", b: "byd-dolphin", veredicto: "El Dolphin tiene más distancia entre ejes, algo más de maletero e ISOFIX en tres asientos. El e-208 es 24 cm más corto y se aparca mejor. En autonomía, casi iguales." },
  { a: "peugeot-e-208", b: "byd-dolphin-surf", veredicto: "El e-208 tiene cinco plazas y llega unos 65 km más lejos. El Dolphin Surf es más alto, así que se entra mejor, y carga a 11 kW de serie. El maletero es el mismo." },
  { a: "peugeot-e-208", b: "mg4", veredicto: "El MG4 llega 100 km más lejos, carga más rápido en ruta y tiene unos 80 litros más de maletero. El e-208 es 23 cm más corto y 9 más estrecho: gana en ciudad." },
  { a: "peugeot-e-208", b: "volkswagen-id-3", veredicto: "El ID.3 es más grande por dentro y llega mucho más lejos, con una batería bastante mayor. El e-208 es 21 cm más corto y más fácil de meter en un garaje justo." },
  { a: "peugeot-e-208", b: "cupra-born", veredicto: "El Born llega 150 km más lejos, corre más y carga más rápido en ruta. El e-208 es 27 cm más corto y admite carga en el techo, algo que la ficha del Born no recoge." },
  { a: "dacia-spring", b: "citroen-e-c3", veredicto: "El ë-C3 tiene cinco plazas, llega unos 80 km más lejos y carga más rápido en ruta. El Spring es más corto y tiene algo más de maletero, y puede dar corriente a otros aparatos." },
  { a: "dacia-spring", b: "byd-dolphin-surf", veredicto: "El Dolphin Surf llega casi 100 km más lejos, carga más rápido y tiene ISOFIX en tres asientos. El Spring es 13 cm más corto y tiene algo más de maletero. Los dos son de cuatro plazas." },
  { a: "dacia-spring", b: "leapmotor-t03", veredicto: "Los dos son para ciudad y de cuatro plazas. El T03 es más corto y llega unos 50 km más lejos. El Spring tiene unos 125 litros más de maletero." },
  { a: "cupra-born", b: "cupra-raval", veredicto: "El Born es 28 cm más largo y llega mucho más lejos. El Raval, más corto, tiene unos 55 litros más de maletero, admite carga en el techo y puede remolcar. Por espacio de carga gana el pequeño." },
  { a: "cupra-born", b: "volkswagen-id-3", veredicto: "Son el mismo coche por debajo: misma batería, mismo maletero y casi la misma autonomía. El Born apunta a lo deportivo y el ID.3 a lo práctico. Aquí manda el gusto y la oferta que te hagan." },
  { a: "cupra-born", b: "skoda-elroq", veredicto: "El Elroq es más alto y largo, tiene 85 litros más de maletero y puede remolcar 1.800 kg. El Born llega algo más lejos con una batería parecida. Familia o conducción." },
  { a: "cupra-born", b: "mg4", veredicto: "Miden casi lo mismo y tienen el mismo maletero. El Born llega unos 50 km más lejos y carga más rápido en ruta. El MG4 admite carga en el techo y un remolque pequeño." },
  { a: "cupra-born", b: "renault-5-e-tech", veredicto: "El Born es un compacto para todo y llega 140 km más lejos. El Renault 5 mide 40 cm menos, trae la bomba de calor de serie y puede llevar un remolque pequeño." },
  { a: "volkswagen-id-3", b: "volkswagen-id-4", veredicto: "Llevan una batería parecida. El ID.3 es 32 cm más corto y llega más lejos. El ID.4 tiene unos 150 litros más de maletero, puede remolcar y admite carga en el techo." },
  { a: "volkswagen-id-3", b: "kia-ev3", veredicto: "El ID.3 llega un poco más lejos y carga más rápido en ruta. El EV3 tiene 75 litros más de maletero, admite carga en el techo y puede remolcar 1.000 kg. Miden casi igual." },
  { a: "volkswagen-id-3", b: "volvo-ex30", veredicto: "El ID.3 llega 125 km más lejos y tiene más maletero. El EX30 acelera más, trae bomba de calor de serie y puede remolcar 1.600 kg. De largo son casi iguales." },
  { a: "volkswagen-id-3", b: "renault-5-e-tech", veredicto: "El ID.3 es para viajar: llega 145 km más lejos y carga más rápido. El Renault 5 mide 34 cm menos y trae la bomba de calor de serie. En maletero se llevan unos 60 litros." },
  { a: "volkswagen-id-3", b: "skoda-elroq", veredicto: "El Elroq es más alto, tiene 85 litros más de maletero y puede remolcar. El ID.3 llega unos 40 km más lejos y es 22 cm más corto. Si no tienes bola ni cofre, el ID.3 cunde más." },
  { a: "volkswagen-id-polo", b: "renault-5-e-tech", veredicto: "Empatan en autonomía. El ID. Polo mide 13 cm más y tiene 115 litros más de maletero, además de remolcar más. El Renault 5 trae la bomba de calor de serie; en el Volkswagen es opcional." },
  { a: "volkswagen-id-polo", b: "kia-ev2", veredicto: "Miden lo mismo de largo. El ID. Polo tiene unos 80 litros más de maletero e ISOFIX en tres asientos. El EV2 es más alto y llega un poco más lejos." },
  { a: "volkswagen-id-polo", b: "volkswagen-id-3", veredicto: "El ID.3 llega 150 km más lejos y carga más rápido en ruta. El ID. Polo es 21 cm más corto y, aun así, tiene más maletero, y además puede remolcar." },
  { a: "volkswagen-id-polo", b: "byd-dolphin", veredicto: "En autonomía están casi empatados. El ID. Polo es 24 cm más corto y tiene casi 100 litros más de maletero. El Dolphin trae la bomba de calor de serie." },
  { a: "volkswagen-id-polo", b: "byd-dolphin-surf", veredicto: "El ID. Polo tiene cinco plazas, más autonomía y unos 130 litros más de maletero, en solo 6 cm más. El Dolphin Surf es casi 10 cm más estrecho." },
  { a: "volkswagen-id-polo", b: "cupra-raval", veredicto: "Son casi el mismo coche: miden igual, y tienen la misma batería y el mismo maletero. Cambian el diseño, el equipamiento y la oferta. Compara esas tres cosas en la versión que quieras." },
  { a: "ford-puma-gen-e", b: "byd-atto-2", veredicto: "El Puma tiene unos 75 litros más de maletero, un hueco delantero y es 10 cm más corto. El Atto 2 llega un poco más lejos, trae bomba de calor y puede dar corriente a otros aparatos." },
  { a: "ford-puma-gen-e", b: "renault-5-e-tech", veredicto: "El Puma gana por espacio, con casi 200 litros más de maletero. El Renault 5 llega más lejos, es 29 cm más corto y trae bomba de calor de serie." },
  { a: "ford-puma-gen-e", b: "renault-4-e-tech", veredicto: "El Puma tiene unos 100 litros más de maletero y un hueco delantero. El Renault 4 llega un poco más lejos, trae bomba de calor y da corriente a otros aparatos. Miden casi lo mismo." },
  { a: "ford-puma-gen-e", b: "kia-ev3", veredicto: "El EV3 llega mucho más lejos y carga más rápido en ruta. El Puma tiene algo más de maletero y es más corto. Si haces viajes, el EV3; si no sales de tu zona, el Puma." },
  { a: "ford-puma-gen-e", b: "cupra-born", veredicto: "El Born llega 185 km más lejos y carga más rápido en ruta. El Puma tiene unos 140 litros más de maletero, admite carga en el techo y puede remolcar. Carretera o maletero." },
  { a: "ford-puma-gen-e", b: "volvo-ex30", veredicto: "El EX30 llega más lejos, corre más, trae bomba de calor y remolca el doble. El Puma responde con 200 litros más de maletero en el mismo largo." },
  { a: "hyundai-kona", b: "kia-ev3", veredicto: "El EV3 llega más lejos y carga más rápido en ruta. En maletero están empatados y miden casi lo mismo. El Kona es algo más estrecho y admite más peso en el techo, 100 kg." },
  { a: "hyundai-ioniq-5", b: "hyundai-kona", veredicto: "El Ioniq 5 es más grande y carga mucho más rápido en ruta, así que rinde en viajes. El Kona es 30 cm más corto y más fácil de aparcar, con un maletero solo algo menor." },
  { a: "skoda-enyaq", b: "skoda-elroq", veredicto: "Misma batería y casi la misma autonomía. El Enyaq es 17 cm más largo y tiene 115 litros más de maletero. Si no llenas el coche a menudo, el Elroq hace lo mismo ocupando menos." },
  { a: "skoda-enyaq", b: "kia-ev5", veredicto: "El Enyaq llega unos 50 km más lejos, tiene ISOFIX en tres asientos y puede remolcar 2.000 kg. El EV5 es algo más corto y tiene un hueco delantero mayor. En maletero están muy cerca." },
  { a: "skoda-enyaq", b: "hyundai-ioniq-5", veredicto: "El Enyaq gana en maletero y en remolque. El Ioniq 5 admite más potencia en carga rápida y tiene un hueco delantero más grande. En autonomía y tamaño están casi empatados." },
  { a: "skoda-epiq", b: "skoda-elroq", veredicto: "El Elroq llega 130 km más lejos y carga más rápido en ruta. El Epiq es 32 cm más corto y tiene el mismo maletero. Si te mueves por tu zona, el Epiq es suficiente." },
  { a: "skoda-epiq", b: "byd-atto-2", veredicto: "El Epiq es 14 cm más corto y aun así tiene algo más de maletero. El Atto 2 llega un poco más lejos, carga más rápido en ruta y trae la bomba de calor de serie." },
  { a: "skoda-epiq", b: "cupra-raval", veredicto: "Comparten batería y carga rápida. El Epiq es más alto, 12 cm más largo y tiene algo más de maletero. El Raval es más bajo y llega un poco más lejos." },
  { a: "skoda-epiq", b: "volkswagen-id-polo", veredicto: "Misma batería y misma carga rápida. El Epiq es 12 cm más largo, más alto y tiene unos 35 litros más de maletero. El ID. Polo llega un poco más lejos." },
  { a: "skoda-epiq", b: "kia-ev2", veredicto: "El Epiq tiene unos 110 litros más de maletero y mide 11 cm más. El EV2 llega unos 40 km más lejos. En los dos la bomba de calor es opcional." },
  { a: "skoda-epiq", b: "kia-ev3", veredicto: "El EV3 llega 135 km más lejos y carga más rápido en ruta. El Epiq es 13 cm más corto y tiene un maletero parecido. Viajes o día a día: ahí está la diferencia." },
  { a: "skoda-epiq", b: "byd-atto-3", veredicto: "El Atto 3 Evo llega más lejos, admite el doble de potencia en carga rápida y tiene un hueco delantero de 101 litros. El Epiq es 28 cm más corto, con casi el mismo maletero." },
  { a: "skoda-epiq", b: "renault-4-e-tech", veredicto: "Misma autonomía y casi el mismo tamaño. El Epiq tiene 55 litros más de maletero, admite carga en el techo y remolca más. El Renault 4 trae la bomba de calor de serie." },
  { a: "skoda-epiq", b: "ford-puma-gen-e", veredicto: "Miden casi lo mismo. El Puma tiene más maletero y más hueco delantero. El Epiq llega un poco más lejos, remolca más y puede dar corriente a otros aparatos." },
  { a: "ford-puma-gen-e", b: "hyundai-kona", veredicto: "El Kona llega 85 km más lejos y se puede pedir con bomba de calor. El Puma tiene unos 55 litros más de maletero, un hueco delantero mayor y es 14 cm más corto." },
  { a: "cupra-born", b: "renault-megane", veredicto: "El Born llega 65 km más lejos. El Mégane tiene 55 litros más de maletero, trae la bomba de calor de serie, admite carga en el techo y puede remolcar 900 kg." },
  { a: "renault-twingo", b: "dacia-spring", veredicto: "Son primos: misma batería, cuatro plazas y casi el mismo tamaño y autonomía. El Twingo tiene un poco más de maletero sin abatir los asientos y el Spring más con ellos abatidos. Decide por diseño, equipamiento y precio." },
  { a: "byd-dolphin", b: "renault-twingo", veredicto: "El Dolphin es para todo: casi el doble de autonomía, cinco plazas y bomba de calor. El Twingo es 50 cm más corto y tiene un maletero parecido: es el que quieres en ciudad." },
  { a: "renault-twingo", b: "byd-dolphin-surf", veredicto: "Los dos son de cuatro plazas. El Dolphin Surf llega unos 85 km más lejos y carga más rápido. El Twingo es 20 cm más corto y tiene unos 50 litros más de maletero." },
  { a: "renault-twingo", b: "renault-5-e-tech", veredicto: "El Twingo es de ciudad: más corto y más estrecho, con cuatro plazas. El Renault 5 llega casi el doble de lejos, tiene cinco plazas, bomba de calor de serie y carga más rápido. En maletero gana el Twingo por poco." },
  { a: "renault-twingo", b: "hyundai-inster", veredicto: "Miden casi lo mismo y tienen cuatro plazas. El Inster llega 115 km más lejos, carga más rápido y se puede pedir con bomba de calor. El Twingo es más ancho y más bajo." },
  { a: "peugeot-e-208", b: "peugeot-e-2008", veredicto: "Misma batería y misma carga rápida: cambia el espacio. El e-2008 es 25 cm más largo y tiene 125 litros más de maletero. El e-208 gasta menos, llega unos 35 km más lejos y se aparca mejor." },
  { a: "peugeot-e-2008", b: "byd-atto-2", veredicto: "El Atto 2 llega unos 40 km más lejos, admite más potencia en carga rápida, trae bomba de calor y da corriente a otros aparatos. El e-2008 es más bajo y más estrecho, con un maletero algo menor." },
  { a: "peugeot-e-2008", b: "hyundai-kona", veredicto: "El Kona llega 85 km más lejos, puede remolcar y admite carga en el techo. El e-2008 tiene ISOFIX en tres asientos y más hueco con los asientos abatidos. Miden casi lo mismo." },
  { a: "peugeot-e-2008", b: "ford-puma-gen-e", veredicto: "En autonomía están empatados. El Puma es más corto y aun así tiene unos 90 litros más de maletero, además de un hueco delantero y remolque. El e-2008 tiene más espacio con los asientos abatidos." },
  // Tanda del 29/12/2026: parejas del autocompletado de Google (segunda tanda).
  { a: "peugeot-e-3008", b: "skoda-enyaq", veredicto: "Los dos son familiares con un maletero casi igual. El e-3008 de batería grande llega unos 40 km más lejos y es 12 cm más corto. El Enyaq remolca más, 2.000 kg frente a 1.200, y tiene hueco delantero." },
  { a: "peugeot-e-3008", b: "skoda-elroq", veredicto: "El e-3008 de batería grande llega unos 50 km más lejos y tiene casi 120 litros más de maletero. El Elroq mide 5 cm menos, puede remolcar 1.800 kg y tiene un pequeño hueco delantero." },
  { a: "peugeot-e-3008", b: "volkswagen-id-4", veredicto: "Miden casi lo mismo. El e-3008 de batería grande llega unos 50 km más lejos y tiene 55 litros más de maletero. En carga rápida están muy cerca, así que decide sobre todo el espacio y el precio." },
  { a: "peugeot-e-3008", b: "kia-ev3", veredicto: "El e-3008 es el familiar: unos 45 km más de autonomía y casi 130 litros más de maletero. El EV3 es 24 cm más corto y más fácil de aparcar. Si no necesitas tanto maletero, basta con el Kia." },
  { a: "peugeot-e-3008", b: "cupra-tavascan", veredicto: "El e-3008 de batería grande llega unos 50 km más lejos, admite más potencia en carga rápida y tiene unos 50 litros más de maletero. El Tavascan es más bajo y 10 cm más largo." },
  { a: "peugeot-e-3008", b: "renault-scenic", veredicto: "En autonomía están empatados y los dos tienen ISOFIX en tres asientos. El e-3008 tiene unos 45 litros más de maletero. El Scenic es 7 cm más corto y más bajo, y trae la bomba de calor de serie." },
  { a: "peugeot-e-2008", b: "peugeot-e-3008", veredicto: "El e-3008 de batería grande llega 200 km más lejos, puede remolcar y tiene unos 155 litros más de maletero. El e-2008 es 24 cm más corto y más estrecho. Si haces viajes, el e-3008; si es para diario, el e-2008." },
  { a: "cupra-tavascan", b: "skoda-enyaq", veredicto: "Misma batería y casi la misma autonomía. El Enyaq tiene 45 litros más de maletero, admite más potencia en carga rápida y remolca el doble. El Tavascan es más bajo: se elige sobre todo por diseño." },
  { a: "cupra-tavascan", b: "toyota-c-hr", veredicto: "El Tavascan llega un poco más lejos, tiene unos 125 litros más de maletero e ISOFIX en tres asientos. El C-HR+ es 12 cm más corto, admite algo más de potencia en carga rápida y trae la bomba de calor de serie." },
  { a: "cupra-born", b: "cupra-tavascan", veredicto: "El Tavascan es más grande: 32 cm más largo, con 155 litros más de maletero y remolque de hasta 1.000 kg. El Born llega unos 35 km más lejos, carga más rápido y se aparca mejor." },
  { a: "bmw-ix1", b: "skoda-elroq", veredicto: "El Elroq llega unos 50 km más lejos, admite más potencia en carga rápida y remolca más. El iX1 trae la bomba de calor de serie y tiene 20 litros más de maletero. Miden casi lo mismo." },
  { a: "bmw-ix1", b: "skoda-enyaq", veredicto: "El Enyaq es más grande: 16 cm más largo, con casi 100 litros más de maletero y unos 60 km más de autonomía. El iX1 es más corto y trae la bomba de calor de serie." },
  { a: "bmw-ix1", b: "kia-ev3", veredicto: "El EV3 llega unos 55 km más lejos, mide 20 cm menos y puede dar corriente a otros aparatos. El iX1 tiene ISOFIX en tres asientos, 30 litros más de maletero y bomba de calor de serie." },
  { a: "nissan-leaf", b: "kia-ev3", veredicto: "En autonomía están empatados y el maletero es parecido, con más hueco en el EV3 al abatir los asientos. El Leaf admite un poco más de potencia en carga rápida y trae la bomba de calor de serie." },
  { a: "nissan-leaf", b: "toyota-c-hr", veredicto: "El Leaf es 17 cm más corto y aun así llega un poco más lejos y tiene 20 litros más de maletero. El C-HR+ gana espacio con los asientos abatidos. En carga rápida están empatados." },
  { a: "nissan-leaf", b: "skoda-epiq", veredicto: "El Leaf es para viajar: 135 km más de autonomía y carga más rápida. El Epiq es 18 cm más corto y tiene más maletero, así que sale mejor parado si te mueves por tu zona." },
  { a: "nissan-micra", b: "renault-5-e-tech", veredicto: "Son casi el mismo coche: misma batería, misma autonomía, mismo maletero y misma carga. Cambian el diseño, el equipamiento y la garantía. Pide precio de los dos y compara." },
  { a: "nissan-micra", b: "ford-puma-gen-e", veredicto: "El Micra llega unos 45 km más lejos y trae la bomba de calor de serie. El Puma es 24 cm más largo y tiene casi 200 litros más de maletero, además de un hueco delantero." },
  { a: "nissan-micra", b: "peugeot-e-208", veredicto: "Con la batería grande del Micra llegan casi igual de lejos. El Micra puede remolcar 500 kg y trae la bomba de calor de serie. Son dos utilitarios de tamaño y maletero parecidos." },
  { a: "leapmotor-c10", b: "leapmotor-b10", veredicto: "El C10 es 22 cm más largo, llega unos 45 km más lejos y tiene 45 litros más de maletero. El B10 es más corto y más fácil de aparcar, y en lo demás se parecen mucho." },
  { a: "leapmotor-c10", b: "deepal-s05", veredicto: "El C10 llega un poco más lejos y tiene más espacio con los asientos abatidos. El S05 es 14 cm más corto, tiene más maletero con los asientos puestos y un hueco delantero enorme, de 159 litros." },
  { a: "leapmotor-c10", b: "byd-atto-3", veredicto: "En autonomía están empatados. El Atto 3 Evo es 28 cm más corto y aun así tiene más maletero y un hueco delantero de 101 litros. El C10 gana espacio con los asientos abatidos." },
  { a: "leapmotor-b03x", b: "mg4-urban", veredicto: "El MG4 Urban llega unos 45 km más lejos, tiene 170 litros más de maletero y puede remolcar 500 kg. El B03X es más corto, más alto y admite más potencia en carga rápida." },
  { a: "leapmotor-b03x", b: "leapmotor-b10", veredicto: "El B10 llega unos 65 km más lejos y admite más potencia en carga rápida, pero mide 25 cm más. El B03X es más manejable y tiene algo más de maletero con los asientos puestos." },
  { a: "leapmotor-b03x", b: "byd-atto-2", veredicto: "El Atto 2 llega unos 40 km más lejos, carga más rápido, tiene 40 litros más de maletero e ISOFIX en tres asientos. Miden casi lo mismo y los dos traen la bomba de calor de serie." },
  { a: "mg-s5", b: "byd-atto-3", veredicto: "El Atto 3 Evo gana en autonomía, carga rápida, maletero y remolque, y suma un hueco delantero de 101 litros. Miden casi lo mismo: el MG S5 compensa si te sale bastante más barato." },
  { a: "mg-s5", b: "mg4-urban", veredicto: "El MG4 Urban es más bajo y tiene unos 125 litros más de maletero con los asientos puestos. El MG S5 va más alto, llega un poco más lejos y admite bastante más potencia en carga rápida." },
  { a: "mg-s5", b: "kia-ev3", veredicto: "El EV3 llega 90 km más lejos y es 18 cm más corto, con un maletero casi igual. El MG S5 gana espacio con los asientos abatidos. En carga rápida están muy cerca." },
  { a: "mg4", b: "mg-s5", veredicto: "El MG4 de batería grande llega unos 70 km más lejos y es 19 cm más corto. El MG S5 va más alto y tiene 65 litros más de maletero, así que encaja mejor en una familia." },
];

export const slugDuelo = (d: Duelo) => `${d.a}-vs-${d.b}`;
export const DUELO_POR_SLUG = new Map(DUELOS.map((d) => [slugDuelo(d), d]));
export const duelosDe = (id: string) => DUELOS.filter((d) => d.a === id || d.b === id);
export const nombreDuelo = (d: Duelo) => `${FICHA_POR_ID.get(d.a)!.nombre} o ${FICHA_POR_ID.get(d.b)!.nombre}`;

export interface FilaDuelo {
  dato: string;
  a: string;
  b: string;
  /** Quién sale mejor, solo cuando «más» o «menos» es claramente mejor. */
  gana?: "a" | "b";
}

/** Filas de la tabla: siempre la versión con más batería de cada uno. */
export function filasDuelo(x: FichaCoche, y: FichaCoche): FilaDuelo[] {
  const [v, w] = [mayor(x), mayor(y)];
  const filas: FilaDuelo[] = [];
  const fila = (dato: string, a: number | null, b: number | null, unidad: string, mejor?: "mas" | "menos") => {
    if (a === null || b === null) return;
    filas.push({ dato, a: `${num(a)} ${unidad}`, b: `${num(b)} ${unidad}`, gana: !mejor || a === b ? undefined : a > b === (mejor === "mas") ? "a" : "b" });
  };
  fila("Autonomía real estimada", v.real, w.real, "km", "mas");
  fila("Autonomía homologada (WLTP)", v.wltp, w.wltp, "km", "mas");
  fila("Autopista con mucho frío", v.frioAutopista, w.frioAutopista, "km", "mas");
  fila("Batería útil", v.kwh, w.kwh, "kWh");
  fila("Maletero", v.maletero, w.maletero, "litros", "mas");
  fila("Maletero con asientos abatidos", v.maleteroMax, w.maleteroMax, "litros", "mas");
  fila("Maletero delantero", v.frunk, w.frunk, "litros", "mas");
  fila("Largo", x.largo, y.largo, "cm");
  fila("Ancho sin espejos", x.ancho, y.ancho, "cm");
  fila("Alto", x.alto, y.alto, "cm");
  fila("Plazas", x.plazas, y.plazas, "", "mas");
  fila("Carga en alterna", v.ac, w.ac, "kW", "mas");
  fila("Carga rápida, pico", v.dc, w.dc, "kW", "mas");
  fila("Remolque con freno", v.remolque, w.remolque, "kg", "mas");
  const si = (t: boolean) => (t ? "Sí" : "No");
  filas.push({ dato: "Da corriente (V2L)", a: si(x.v2l), b: si(y.v2l), gana: x.v2l === y.v2l ? undefined : x.v2l ? "a" : "b" });
  const bomba: Record<string, string> = { serie: "De serie", opcional: "Opcional", no: "No" };
  if (v.bomba && w.bomba) filas.push({ dato: "Bomba de calor", a: bomba[v.bomba]!, b: bomba[w.bomba]! });
  return filas;
}

export { maleteroMayor };

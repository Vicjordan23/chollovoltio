/** Tipos de producto de Chollo Voltio. El orden de REGLAS importa: gana la primera que encaja. */
export type IdCategoria =
  | "carga"
  | "cargadores-usb"
  | "alfombrillas"
  | "maletero"
  | "consola"
  | "pantalla"
  | "soportes"
  | "camaras"
  | "infladores"
  | "aspiradores"
  | "parasoles"
  | "emergencia"
  | "neveras"
  | "fundas"
  | "mascotas"
  | "asiento"
  | "accesorios-carga"
  | "arrancadores"
  | "limpieza"
  | "invierno"
  | "seguridad"
  | "luces"
  | "llaves"
  | "otros";

export interface Categoria {
  id: IdCategoria;
  nombre: string;
}

export const CATEGORIAS: Categoria[] = [
  { id: "carga", nombre: "Cables y cargadores Tipo 2" },
  { id: "alfombrillas", nombre: "Alfombrillas" },
  { id: "maletero", nombre: "Maletero" },
  { id: "consola", nombre: "Organizadores de consola" },
  { id: "pantalla", nombre: "Protectores de pantalla" },
  { id: "soportes", nombre: "Soportes de móvil" },
  { id: "cargadores-usb", nombre: "Cargadores USB-C" },
  { id: "camaras", nombre: "Cámaras para coche" },
  { id: "infladores", nombre: "Infladores de neumáticos" },
  { id: "aspiradores", nombre: "Aspiradores de coche" },
  { id: "parasoles", nombre: "Parasoles" },
  { id: "emergencia", nombre: "Balizas V16" },
  { id: "neveras", nombre: "Neveras para coche" },
  { id: "fundas", nombre: "Fundas de asiento" },
  { id: "mascotas", nombre: "Viajar con perro" },
  { id: "asiento", nombre: "Organizadores de asiento" },
  { id: "accesorios-carga", nombre: "Accesorios para el cable de carga" },
  { id: "arrancadores", nombre: "Arrancadores de batería" },
  { id: "limpieza", nombre: "Limpieza del coche" },
  { id: "invierno", nombre: "Antihielo e invierno" },
  { id: "seguridad", nombre: "Martillos de emergencia" },
  { id: "luces", nombre: "Luces de interior" },
  { id: "llaves", nombre: "Fundas de llave" },
  { id: "otros", nombre: "Otros" },
];

/** Grupo general del catálogo (buscar.txt) → tipo de producto. */
export const CATEGORIA_DE_GRUPO: Record<string, IdCategoria> = {
  Carga: "carga",
  Wallbox: "carga",
  "Cargador portátil": "carga",
  "Cargador USB": "cargadores-usb",
  Maletero: "maletero",
  "Soporte móvil": "soportes",
  Cámara: "camaras",
  Inflador: "infladores",
  Aspirador: "aspiradores",
  Parasol: "parasoles",
  Emergencia: "emergencia",
  "Nevera": "neveras",
  "Funda asiento": "fundas",
  "Mascotas": "mascotas",
  "Organizador asiento": "asiento",
  "Accesorios de carga": "accesorios-carga",
  "Arrancador": "arrancadores",
  "Limpieza": "limpieza",
  "Invierno": "invierno",
  "Martillo": "seguridad",
  "Luces interior": "luces",
};

const REGLAS: [IdCategoria, RegExp][] = [
  ["llaves", /funda.{0,20}llave|carcasa.{0,20}llave|cubierta.{0,20}llave|llave.{0,30}(funda|carcasa|silicona|tpu)/],
  ["pantalla", /protector(a|es)? (de |para )?(la )?pantalla|protectora de pantalla|protector pantalla|cluster protector|cockpit protector|cristal templado|screen protector/],
  ["maletero", /^(?!.*(alfombrillas (de )?coche y maletero|alfombrillas y maletero|juego de alfombrillas|alfombrillas tpe premium)).*(alfombrilla[s]? (protectora )?(para |de )?(coche )?maletero|alfombrilla maletero|bandeja de maletero|cubeta maletero|protector maletero)/],
  ["alfombrillas", /alfombr|tapete|tapis de sol/],
  ["fundas", /funda.{0,25}asiento|fundas? de asientos|cubre ?asientos?/],
  ["consola", /consola|reposabrazos|almacenamiento|organiza|bandeja|bajo asiento/],
  ["carga", /tipo ?2|type ?2|wallbox|cargador portatil|cable de carga/],
  ["cargadores-usb", /cargador|\busb|inalambric|carga inalambrica/],
  ["soportes", /soporte (de |para )?(movil|telefono)|magsafe/],
  ["camaras", /dashcam|camara/],
  ["infladores", /inflador|compresor/],
  ["aspiradores", /aspirador/],
  ["parasoles", /parasol/],
  ["emergencia", /\bv16\b|baliza/],
];

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Tipo de producto a partir del título (y, si hace falta, la descripción). */
export function categoriaDe(titulo: string, descripcion = ""): IdCategoria {
  for (const texto of [titulo, descripcion]) {
    const t = normalizar(texto);
    for (const [id, regla] of REGLAS) if (regla.test(t)) return id;
  }
  return "otros";
}

export function nombreCategoria(id: IdCategoria): string {
  return CATEGORIAS.find((c) => c.id === id)?.nombre ?? "Otros";
}

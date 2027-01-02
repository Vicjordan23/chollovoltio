
## 23/12/2026 - Aviso automático a Bing (IndexNow)
- `indexnow.py` (igual en Chollesla, Chollo Voltio y Chollobrico) y el flujo «Avisar a los buscadores»: una vez al día manda a IndexNow las páginas nuevas y retiradas del sitemap. La primera vez las manda todas. Google no usa IndexNow.
- La clave es pública: el archivo `.txt` con nombre de 32 letras y números en la carpeta `public`. No borrarlo.
- Deshacer: borrar el flujo.

## 24/12/2026 - Cargador y cable de cada coche
- 20 páginas `/coches/<modelo>/cargador` (`lib/cargador.ts`): qué cargador de casa y qué cable necesita, y kilómetros por noche. Sale de `fichas-coches.json` y `carga.ts`; no hay datos nuevos.
- Calculadora: el Volkswagen ID.4 Pure tiene 58 kWh útiles (ponía 52, el modelo antiguo).
- Deshacer: revertir el PR.

## 24/12/2026 - La web a todo el ancho en ordenador
- `app/ancho.css` (igual en Chollesla, Chollo Voltio y Chollobrico): desde 1500 px el contenido ocupa todo el ancho. `ancho-web` es el marco de cada página, `ancho-texto` los bloques de lectura (de dos en dos), `rejilla-ancha` las tarjetas. En el móvil no cambia nada; en portátil, comparativas y fichas llegan a 1250 px.
- Página nueva: usar `ancho-web` en el `main` en vez de `max-w-[1250px]`.
- Deshacer: revertir el PR.

## 24/12/2026 - Tope de 1900 px en monitores grandes (pedido de Vic)
- A todo el ancho se quedaba demasiado abierto en su pantalla de 2560 px. Desde 1950 px, menú y contenido se centran en 1900 px, los lados van en gris azulado y los párrafos no pasan de 56rem (`app/ancho.css`, igual en las tres webs). Por debajo de 1950 px no cambia nada.
- Deshacer: revertir el PR.

## 25/12/2026 - Menos páginas flojas para Google
- Search Console (datos del 21/12): 93 páginas indexadas (antes 270), 373 descubiertas y 180 rastreadas sin indexar; entre estas, 14 comparativas, 22 de «Los mejores» y 15 guías. Las fichas de producto eran la mayor parte del sitemap con texto de Amazon.
- `fichaIndexable` (`datos/textos.ts`): solo se indexan las fichas que Google ya enseñó (`slugs-con-impresiones.json`) o con texto escrito a mano. El resto sigue en la web con `noindex, follow` y fuera del sitemap.
- Artículos automáticos: de 5 a 1 al día (`MAXIMO` en `scripts/articulos-auto.mjs`).
- Medir hacia el 25/1: páginas indexadas e impresiones de `/coches`. Deshacer: revertir el PR.

## 26/12/2026 - Problemas y llamadas a revisión de 5 coches
- `/coches/<modelo>/problemas` para Volvo EX30, Kia EV3, Renault 5 E-Tech, BYD Dolphin Surf y Leapmotor T03. Textos y fuentes en `datos/problemas-coches.json`; las notas `[^n]` enlazan a la fuente n. Los preparan los agentes de Muse de Vic y se revisan aquí antes de publicar.
- Coche nuevo: añadir su entrada al JSON; la página, el sitemap, llms.txt y el enlace desde su ficha salen solos. Prueba: `scripts/problemas.test.mjs`.
- Al salir una llamada nueva, cambiar el texto y `FECHA_PROBLEMAS`.
- Deshacer: revertir el PR.

## 26/12/2026 - Problemas conocidos de otros 5 coches
- `/coches/<modelo>/problemas` para BYD Atto 3, BYD Seal, Leapmotor B10, Skoda Elroq y Volkswagen ID.4. Los prepararon los agentes de Muse; aquí se han comprobado la alerta europea de la batería del ID.4 (93MF), Volkswagen Reino Unido, Euro NCAP y el arreglo del B10.
- Deshacer: revertir el PR.

## 27/12/2026 - Problemas conocidos del BYD Atto 2 y del Mercedes CLA
- `/coches/byd-atto-2/problemas` y `/coches/mercedes-cla/problemas`, preparadas por los agentes de Muse. Comprobadas aquí las siete campañas del CLA (MotorFiable) y la reclamación del Atto 2 en la OCU.
- Deshacer: revertir el PR.

## 27/12/2026 - Problemas conocidos de seis coches más
- `/coches/<id>/problemas` de Citroën ë-C3, Deepal S05, Kia EV2, Leapmotor B05, Toyota C-HR eléctrico y XPeng G6, preparadas por los agentes de Muse. Comprobadas aquí las llamadas del ë-C3, del C-HR+ y del G6 en sus fuentes.
- Deshacer: revertir el PR.

## 27/12/2026 - Copia de las páginas en Cloudflare para no agotar la CPU
- El plan gratis corta a los 10 ms de CPU y algunas visitas recibían el error 1102 (503), también en páginas fijas. `cache-paginas.mjs` guarda un día cada página ya generada en el centro de datos de Cloudflare, atada a la versión desplegada (`VERSION` en `wrangler.jsonc`): con cada despliegue se empieza de cero. No entran panel, api ni navegación interna. Una respuesta que sale de la copia lleva `x-copia: si`.
- Deshacer: revertir el PR.

## 27/12/2026 - Menos peticiones a Cloudflare
- Cada página vista hacía entre 50 y 75 peticiones: Next pedía por adelantado los datos de todos los enlaces visibles. Los enlaces usan ahora `components/Enlace.tsx`, que solo los pide al pulsar. No importar `next/link` directamente.
- El registro de Cloudflare guarda una de cada 20 visitas (`head_sampling_rate` en `wrangler.jsonc`): con todas se agotaba el cupo gratis del día. No afecta a las visitas ni a las estadísticas del panel.
- Deshacer: revertir el PR.

## 28/12/2026 - Datos falsos en «Los mejores…» (repaso de los agentes de Muse)
- Balizas: «Datos hasta 59/2021» salía de leer «RD 159/2021» como una fecha; ahora solo valen años desde 2030. Cables: la lista ya no mezcla wallbox, bolsas ni soportes, y no dice «el más largo de la lista». Alfombrillas: fuera cajas y organizadores.
- Deshacer: revertir el PR.

## 29/12/2026 - Todas las fichas abiertas a Google y /favicon.ico

- Decisión de vic: las fichas de producto dejan de llevar `noindex` y entran todas en el sitemap (`TODAS_ABIERTAS` en `datos/textos.ts`). La puerta de calidad de antes se llama ahora `fichaConTexto` y solo ordena las fotos de las guías.
- `/favicon.ico` daba 404: ahora está en `public/`.
- Medir hacia el 26/1: páginas indexadas y «Rastreada, actualmente sin indexar». Si bajan las guías, poner `TODAS_ABIERTAS` en `false`.

## 29/12/2026 - Títulos y descripciones para Google (pedido de Vic)

- Fichas: el título es el nombre del producto entero, sin precio (`lib/titulo-ficha.ts`). El precio sigue en la descripción.
- `metaPagina` ya no deja títulos de más de 60 caracteres ni descripciones cortadas con «…». Títulos cortos a mano: `lib/titulos-seo.ts` (el H1 no cambia).
- `datos/rutas-con-datos.json`: páginas que Google ya enseñaba el 29/12. Conservan su título de antes.
- Cada ficha enlaza la página de su accesorio y modelo (`/modelo/<modelo>/<categoría>`).
- Título y descripción propios en asiento, limpieza, seguridad y otros.
- Medir hacia el 26/1/2027 en Search Console. Deshacer: revertir el PR.

## 30/12/2026 - Pinterest (pedido de Vic)
- `pines.py` + workflow «Pins de Pinterest» (3 al día, igual que en Chollobrico): láminas de solo texto con fichas de coches, comparativas, carga, problemas y consejos. Sin fotos de Amazon ni precios.
- Textos: `sitio/src/lib/pines.ts` → `/pines.json`. Canales: `/pinterest/{coches,comparativas,carga,problemas,consejos}.xml` (`sitio/pinterest.mjs`, lee la rama `pines`). `hechos.json`, en esa rama, guarda qué ha salido ya: no borrarla.
- Vic reclama la web en Pinterest y conecta cada canal a su tablero. Deshacer: apagar el workflow y quitar los canales en Pinterest.

## 02/01/2027 - Páginas como archivos fijos: casi cero consumo en Cloudflare
- `paginas-fijas.mjs` (igual en Chollesla, Chollo Voltio y Chollobrico) se ejecuta al final de `cf:build` y copia cada página generada a los archivos fijos. Cloudflare los sirve gratis, sin límite y sin CPU. Solo pasan por el Worker `/api`, `/ir`, `/buscar`, `/pinterest`, las redirecciones y las páginas que no existen.
- `components/Enlace.tsx` es ahora un enlace normal. No importar `next/link`: pediría cada página dos veces.
- `/api/populares` y `/api/destacado` se copian una hora. Las direcciones típicas de robots (`.php`, `/wp-…`, `/.env`) se contestan con 404 sin gastar CPU.
- La redirección de www la hace ahora el Worker `chollos-www` (`scripts/www` del repo teslachollos).
- Se publica desde GitHub («Publicar las webs», repo teslachollos), cada hora si hay cambios o a mano.
- Deshacer: quitar `&& node paginas-fijas.mjs` de `cf:build` y lanzar «Publicar las webs».
- 02/01/2027: el buscador instantáneo abre la ficha con una carga normal (antes la pedía dos veces).

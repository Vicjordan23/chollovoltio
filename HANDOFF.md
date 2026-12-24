
## 23/12/2026 - Aviso automático a Bing (IndexNow)
- `indexnow.py` (igual en Chollesla, Chollo Voltio y Chollobrico) y el flujo «Avisar a los buscadores»: una vez al día manda a IndexNow las páginas nuevas y retiradas del sitemap. La primera vez las manda todas. Google no usa IndexNow.
- La clave es pública: el archivo `.txt` con nombre de 32 letras y números en la carpeta `public`. No borrarlo.
- Deshacer: borrar el flujo.

## 24/12/2026 - Cargador y cable de cada coche
- 20 páginas `/coches/<modelo>/cargador` (`lib/cargador.ts`): qué cargador de casa y qué cable necesita, y kilómetros por noche. Sale de `fichas-coches.json` y `carga.ts`; no hay datos nuevos.
- Calculadora: el Volkswagen ID.4 Pure tiene 58 kWh útiles (ponía 52, el modelo antiguo).
- Deshacer: revertir el PR.

## 24/12/2026 - La web a todo el ancho en ordenador
- `app/ancho.css` (igual en Chollesla, Chollo Voltio y Chollobrico): desde 1500 px el contenido ocupa todo el ancho. `ancho-web` es el marco de cada página, `ancho-texto` los bloques de lectura (de dos en dos), `rejilla-ancha` las tarjetas y `ancho-doble` los listados (dos columnas desde 2200 px). En el móvil no cambia nada; en portátil, comparativas y fichas llegan a 1250 px.
- Página nueva: usar `ancho-web` en el `main` en vez de `max-w-[1250px]`.
- Deshacer: revertir el PR.

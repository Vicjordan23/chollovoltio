
## 23/12/2026 - Aviso automático a Bing (IndexNow)
- `indexnow.py` (igual en Chollesla, Chollo Voltio y Chollobrico) y el flujo «Avisar a los buscadores»: una vez al día manda a IndexNow las páginas nuevas y retiradas del sitemap. La primera vez las manda todas. Google no usa IndexNow.
- La clave es pública: el archivo `.txt` con nombre de 32 letras y números en la carpeta `public`. No borrarlo.
- Deshacer: borrar el flujo.

## 24/12/2026 - Cargador y cable de cada coche
- 20 páginas `/coches/<modelo>/cargador` (`lib/cargador.ts`): qué cargador de casa y qué cable necesita, y kilómetros por noche. Sale de `fichas-coches.json` y `carga.ts`; no hay datos nuevos.
- Calculadora: el Volkswagen ID.4 Pure tiene 58 kWh útiles (ponía 52, el modelo antiguo).
- Deshacer: revertir el PR.

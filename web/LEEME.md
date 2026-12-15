# Web de Chollo Voltio

Web estática que se genera a partir de `catalogo.json` (el mismo catálogo que usan Telegram y los reels).
No toca nada de lo que publica reels ni Telegram: solo lee `catalogo.json`.

- `generar.py`: crea `web/dist` (portada con chollos reales, una ficha por producto, páginas por modelo y por tipo de accesorio, páginas legales, `sitemap.xml`, `robots.txt`, `llms.txt`, `404.html`). Solo biblioteca estándar de Python 3.11+.
- `estilo.css`: estilos (identidad Voltio: azul noche, amarillo voltio, azul rayo).
- `static/`: logo, favicon e imagen para redes (sacados de `fabrica/reales/marca/logo_voltio.png`).
- Pruebas: `python3 -m unittest discover web`.
- Vista local: `python3 web/generar.py --vista` y abrir `web/dist/index.html`.

## Reglas
- «Chollo» solo con descuento real: al menos 10 % y 2 € menos que el precio de referencia de Amazon (las mismas que Chollesla).
- Cada precio lleva su fecha. Si el catálogo tiene más de 2 días, la página oculta los precios y avisa.
- Enlaces de Amazon con `rel="sponsored nofollow"` y la etiqueta `chollovoltio-21` (o la variable `AMAZON_TAG`).
- Aviso de afiliado de Amazon en el pie y en cada ficha.
- Las previews (ramas que no son `main`) salen con `noindex`.

## Despliegue en Cloudflare (Worker con archivos estáticos, como Chollesla)
Workers & Pages > Create application > From Git repository > `Vicjordan23/chollovoltio` (usa `wrangler.jsonc` de la raíz):
- Production branch: `main`
- Build command: `python3 web/generar.py`
- Deploy command: `npx wrangler deploy`
- Build watch paths (Settings > Build): incluir `catalogo.json` y `web/*`. Importante: el canal hace commits cada 30 min («Anotar publicacion») y sin este filtro gastaría builds de más.
- Variables (Settings > Build > Variables and secrets, ninguna es secreta): `SITIO` (p. ej. `https://chollovoltio.es`), `AMAZON_TAG=chollovoltio-21`, `TITULAR_NOMBRE`, `TITULAR_NIF`, `TITULAR_DIRECCION` (aviso legal; si faltan sale «pendiente de completar»).
- Opcional: Web Analytics de Cloudflare (sin cookies) desde la pestaña Metrics.

La web se reconstruye sola cada vez que `actualizar.yml` guarda el catálogo del día.

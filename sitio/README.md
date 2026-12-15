# Web de Chollo Voltio (formato Chollesla)

Next.js 16 + OpenNext en Cloudflare Workers (Worker `chollovoltio-web`).

- `npm run build` / `npm run cf:build`: el prebuild (`scripts/importar.mjs`) convierte `../catalogo.json` en `src/datos/*.json`.
- `npm test`: pruebas del importador (regla de chollo: ≥10 % y ≥2 €).
- Workers Builds: raíz `sitio`, build `npm run cf:build`, deploy `npx opennextjs-cloudflare deploy`, `NODE_VERSION=24`.
- Estadísticas del panel `/admin`: D1 `chollovoltio-estadisticas` (binding `BD`). Clave del panel: secreto `ADMIN_CLAVE` del Worker.
- La web antigua (`web/`, Python) y los reels no dependen de esta carpeta.

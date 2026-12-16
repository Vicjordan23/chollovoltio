# Web de Chollo Voltio (formato Chollesla)

Next.js 16 + OpenNext en Cloudflare Workers (Worker `chollovoltio-web`).

- `npm run build` / `npm run cf:build`: el prebuild (`scripts/importar.mjs`) convierte `../catalogo.json` en `src/datos/*.json`.
- `npm test`: pruebas del importador (regla de chollo: ≥10 % y ≥2 €).
- Workers Builds: raíz `sitio`, build `npm run cf:build`, deploy `npx opennextjs-cloudflare deploy`, `NODE_VERSION=24`.
- Estadísticas del panel `/admin`: D1 `chollovoltio-estadisticas` (binding `BD`). Clave del panel: secreto `ADMIN_CLAVE` del Worker.
- La web antigua (`web/`, Python) y los reels no dependen de esta carpeta.

## Calendario de artículos (desde 16/12/2026)

Guías (`src/lib/guias.ts`, `src/lib/guias-nuevas.ts`) y artículos «Los mejores…» (`src/lib/rankings.ts`) pueden llevar
`publicar: "AAAA-MM-DD"`: hasta ese día (hora de Madrid) no tienen página ni salen en índices, enlaces ni sitemap.
Como la web se recompila con cada commit del repo, cada pieza sale sola el día que toca. `npm run calendario` enseña lo
programado; para añadir más, escribe la pieza con la siguiente fecha libre y, si quieres, `lecturas` con las rutas a
las que debe enlazar (los enlaces de vuelta se ponen solos). Para ver un día concreto: `HOY=2026-12-24 npm run build`.

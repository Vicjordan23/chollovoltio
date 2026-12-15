import type { NextConfig } from "next";
import retirados from "./src/datos/retirados-config.json";

const nextConfig: NextConfig = {
  // Direcciones antiguas de productos que cambiaron de nombre, y sustituciones puestas a mano.
  async redirects() {
    const sustituidos = Object.entries(retirados.redirigir as Record<string, string>).map(([de, a]) => ({
      source: `/chollo/${de}`,
      destination: `/chollo/${a}`,
      statusCode: 301,
    }));
    // EVDANCE se retiró entera (24/11/2026) y sus fichas seguían recibiendo visitas desde Google.
    return [...sustituidos, { source: "/chollo/evdance-:resto", destination: "/categoria/carga", statusCode: 301 }];
  },
  // Fotos reales de producto: solo de los hosts que acepta urlFoto() en @chollesla/core,
  // pedidas ya reducidas al CDN de cada tienda (src/lib/cargador-fotos.ts).
  images: {
    loader: "custom",
    loaderFile: "./src/lib/cargador-fotos.ts",
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com", pathname: "/images/**" },
    ],
  },
  // Sin cacheComponents: OpenNext aún no lo soporta del todo en Cloudflare, y la web es estática.
  // Así las rutas dinámicas pueden usar dynamicParams = false (404 reales).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

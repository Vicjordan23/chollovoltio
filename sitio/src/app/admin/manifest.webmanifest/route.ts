/** Manifiesto de la app privada: solo cubre /admin, así la web pública no se ofrece como app. */
export const dynamic = "force-static";

export function GET() {
  return new Response(
    JSON.stringify({
      id: "/admin",
      name: "Chollo Voltio Admin",
      short_name: "Admin",
      description: "Panel privado de Chollo Voltio: tráfico, afiliados y redes.",
      lang: "es-ES",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      orientation: "portrait",
      background_color: "#070c18",
      theme_color: "#070c18",
      icons: [
        { src: "/control/icono-192.png", sizes: "192x192", type: "image/png" },
        { src: "/control/icono-512.png", sizes: "512x512", type: "image/png" },
        { src: "/control/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    }),
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}

/**
 * Datos del titular de la web (LSSI art. 10). No se guardan en el repositorio: Vic los pone como variables de build
 * en Cloudflare (Workers → chollovoltio → Settings → Build → Variables). Mientras falten, las páginas legales lo indican.
 */
const leer = (nombre: string) => (process.env[`NEXT_PUBLIC_${nombre}`] ?? process.env[nombre])?.trim() || null;

export const TITULAR = {
  nombre: leer("TITULAR_NOMBRE"),
  nif: leer("TITULAR_NIF"),
  direccion: leer("TITULAR_DIRECCION"),
  email: leer("TITULAR_EMAIL") ?? "chollovoltio@gmail.com",
};

export const ACTUALIZADO = "15/12/2026";

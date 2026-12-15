import type { Metadata, Viewport } from "next";
import "./control.css";

export const metadata: Metadata = {
  title: { absolute: "Chollo Voltio Admin" },
  description: "Panel privado de Chollo Voltio.",
  robots: { index: false, follow: false },
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Admin", statusBarStyle: "black-translucent" },
  icons: { apple: "/control/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return <div className="ctl">{children}</div>;
}

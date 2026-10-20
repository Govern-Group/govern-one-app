import type { Metadata } from "next";
// Polices et icônes auto-hébergées (aucun appel à Google Fonts)
import "@fontsource-variable/ibm-plex-sans";
import "material-symbols/outlined.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Govern One", template: "%s · Govern One" },
  description: "Application cliente (organisation, Startup Edition, partenaire, pages externes)",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full">
      <body className="min-h-full bg-background font-sans text-body-md text-on-surface">
        {children}
      </body>
    </html>
  );
}

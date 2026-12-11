import type { Metadata } from "next";
import { notFound } from "next/navigation";
// Polices et icônes auto-hébergées (aucun appel à Google Fonts)
import "@fontsource-variable/inter";
import "../globals.css";
import { FournisseurLangue } from "@/i18n/client";
import { estLangue, LANGUES } from "@/i18n/langues";
import { getLangue, getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "Govern One", template: "%s · Govern One" },
    description: t("Application cliente (organisation, Startup Edition, partenaire, pages externes)"),
    robots: { index: false, follow: false },
  };
}

/** Une version par langue ; le proxy choisit, sans changer l’adresse, celle du compte. */
export async function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  if (!estLangue((await params).lang)) notFound();
  const langue = await getLangue();
  return (
    <html lang={langue} className="h-full">
      <body className="min-h-full bg-background font-sans text-body-md text-on-surface">
        <FournisseurLangue langue={langue}>{children}</FournisseurLangue>
      </body>
    </html>
  );
}

import Link from "next/link";
import { LogoHorizontal } from "@/components/layout/logo";
import { getT } from "@/i18n/serveur";

/** Cadre des pages publiques de Govern One (page sécurité, vérification des documents signés), sans compte. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-outline-variant/60 bg-surface-container-lowest">
        <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-space-md px-space-lg">
          <Link href="/confiance" className="flex items-center gap-space-sm">
            <LogoHorizontal />
            <span aria-hidden className="h-6 w-px bg-outline-variant" />
            <span className="text-label-md text-on-surface-variant">{t("Sécurité et confiance")}</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-content grow flex-col gap-space-xl px-space-lg py-space-xl">{children}</main>
      <footer className="border-t border-outline-variant/60 py-space-md text-center text-caption text-on-surface-variant">{t("Govern One · informations publiques, sans compte.")}</footer>
    </div>
  );
}

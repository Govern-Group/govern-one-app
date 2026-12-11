import Link from "next/link";
import { getT } from "@/i18n/serveur";

/** Cadre des pages publiques de Govern One (page sécurité, vérification des documents signés), sans compte. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-outline-variant/60 bg-surface-container-lowest">
        <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-space-md px-space-lg">
          <Link href="/confiance" className="flex items-center gap-space-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded bg-primary">
              <span className="material-symbols-outlined text-on-primary">verified_user</span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-headline-sm text-headline-sm text-primary">{t("Govern One")}</span>
              <span className="text-caption text-on-surface-variant">{t("Sécurité et confiance")}</span>
            </span>
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-content grow flex-col gap-space-xl px-space-lg py-space-xl">{children}</main>
      <footer className="border-t border-outline-variant/60 py-space-md text-center text-caption text-on-surface-variant">{t("Govern One · informations publiques, sans compte.")}</footer>
    </div>
  );
}

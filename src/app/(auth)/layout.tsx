import { Icon } from "@/components/ui";

/** Cadre des pages d'authentification : carte centrée, sans navigation applicative. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-container-low px-space-md py-space-xl">
      <div className="mb-space-xl flex items-center gap-space-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded bg-primary-container">
          <Icon name="verified_user" size="lg" className="text-on-primary" />
        </div>
        <div className="flex flex-col">
          <span className="text-headline-sm font-semibold tracking-tight text-primary">Govern One</span>
          <span className="text-tiny tracking-widest text-on-surface-variant uppercase">Prudentiel GRC</span>
        </div>
      </div>
      <main className="w-full max-w-md rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs">{children}</main>
      <p className="mt-space-lg text-caption text-on-surface-variant">© 2025 Govern Group - Corporate. Tous droits réservés.</p>
    </div>
  );
}

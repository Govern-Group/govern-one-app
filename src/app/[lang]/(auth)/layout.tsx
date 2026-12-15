import { Icon } from "@/components/ui";
import { SelecteurLangue } from "@/components/layout/selecteur-langue";
import { getT } from "@/i18n/serveur";

/** Cadre des pages d'authentification : formulaire sur fond blanc, globe centré sur l'Afrique à droite. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="flex min-h-screen gap-space-2xl bg-surface-container-lowest p-space-lg text-on-surface lg:h-dvh lg:min-h-[600px] lg:p-space-2xl">
      {/* Formulaire */}
      <div className="flex min-w-0 flex-1 basis-[520px] flex-col justify-between gap-space-3xl [@media(max-height:800px)]:gap-space-lg overflow-y-auto px-space-sm py-space-lg [@media(max-height:800px)]:py-space-xs sm:px-space-4xl xl:px-20">
        <div className="flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest-darker text-secondary-container">
              <Icon name="verified_user" size="sm" />
            </span>
            <span className="text-body-lg font-semibold tracking-tight text-forest-darker">Govern One</span>
          </div>
          {/* Choix de la langue avant la connexion : mémorisé dans ce navigateur. */}
          <SelecteurLangue />
        </div>
        <main className="my-auto w-full max-w-[380px]">{children}</main>
        <p className="flex items-center gap-space-sm text-caption text-on-surface-variant">
          <Icon name="lock" size="xs" />
          {t("Double authentification · Chiffrement AES-256 · Session journalisée")}
        </p>
      </div>

      {/* Globe */}
      <aside className="relative hidden min-w-0 flex-1 basis-[560px] overflow-hidden rounded-3xl bg-forest-tint/60 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element -- illustration vectorielle décorative */}
        <img src="/images/auth/globe-afrique.svg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute top-space-3xl right-space-3xl flex flex-col gap-2.5 rounded-2xl bg-surface-container-lowest/85 px-4.5 py-space-lg shadow-popover backdrop-blur-sm">
          <span className="text-tiny font-semibold tracking-[0.08em] text-on-surface-variant uppercase">{t("Zones réglementaires")}</span>
          <span className="flex items-center gap-2.5 text-label-md font-semibold text-on-surface">
            <span className="h-2 w-2 rounded-[50%] bg-secondary" />
            UEMOA · BCEAO
            <span className="ml-auto pl-space-md font-medium text-on-surface-variant tabular">{t("{n} pays", { n: 8 })}</span>
          </span>
          <span className="flex items-center gap-2.5 text-label-md font-semibold text-on-surface">
            <span className="h-2 w-2 rounded-[50%] border-2 border-secondary" />
            CEMAC · COBAC
            <span className="ml-auto pl-space-md font-medium text-on-surface-variant tabular">{t("{n} pays", { n: 6 })}</span>
          </span>
        </div>
        <div className="absolute right-10 bottom-9 left-10 flex flex-wrap items-end justify-between gap-space-lg">
          <p className="text-headline-lg leading-tight font-bold tracking-tight text-on-surface">
            {t("Votre conformité,")}
            <br />
            <span className="text-secondary">{t("sous contrôle.")}</span>
          </p>
          <span className="rounded-full bg-surface-container-lowest/80 px-3.5 py-space-sm text-caption font-semibold text-secondary">{t("Conçu pour les institutions africaines")}</span>
        </div>
      </aside>
    </div>
  );
}

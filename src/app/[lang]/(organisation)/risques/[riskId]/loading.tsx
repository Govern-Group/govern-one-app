import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { getT } from "@/i18n/serveur";

/** Attente de la fiche d'un risque : s'affiche dès le clic depuis le registre ou la cartographie. */
export default async function Loading() {
  const t = await getT();
  return (
    <PageMain>
      <PageBand className="border-b border-line bg-surface-container-lowest py-space-xl">
        <div aria-busy="true" aria-label={t("Chargement de la fiche du risque")} className="flex flex-col gap-space-sm">
          <div className="h-3 w-64 animate-pulse rounded bg-surface-container" />
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-surface-container" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-surface-container" />
        </div>
      </PageBand>
      <PageBody>
        <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-[2fr_1fr]">
          <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
          <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
        </div>
      </PageBody>
    </PageMain>
  );
}

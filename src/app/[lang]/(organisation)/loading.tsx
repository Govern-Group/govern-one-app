import { PageBody, PageMain } from "@/components/layout/page";
import { getT } from "@/i18n/serveur";

/** Attente d'une page de l'espace organisation (lecture des données de l'API). */
export default async function Loading() {
  const t = await getT();
  return (
    <PageMain>
      <PageBody>
        <div aria-busy="true" aria-label={t("Chargement")} className="flex flex-col gap-space-xl">
          <div className="h-8 w-1/3 animate-pulse rounded-lg bg-surface-container" />
          <div className="grid grid-cols-2 gap-space-xl lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-surface-container" />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
        </div>
      </PageBody>
    </PageMain>
  );
}

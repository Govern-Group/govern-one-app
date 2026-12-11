import { type ReactNode, Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { EnTeteAdministration } from "@/features/administration/en-tete";
import { getIdentiteConnectee, peut } from "@/lib/api/session";
import { NavAdministration } from "@/features/administration/navigation";
import type { IdOnglet } from "@/features/administration/onglets-donnees";

/** Navigation sans les rubriques que vos droits ne permettent pas de consulter. */
async function NavSelonDroits() {
  const moi = await getIdentiteConnectee();
  const masques: IdOnglet[] = [];
  if (!peut(moi, "audit-log.read")) masques.push("journal");
  if (!peut(moi, "settings.manage")) masques.push("ia");
  return <NavAdministration masques={masques} />;
}

/** Cadre de l'administration : en-tête commun, navigation latérale groupée et contenu de la rubrique. */
export default function LayoutAdministration({ children }: { children: ReactNode }) {
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration />
        <div className="flex flex-col items-start gap-space-xl lg:flex-row">
          <Suspense fallback={<NavAdministration />}>
            <NavSelonDroits />
          </Suspense>
          <div className="flex w-full min-w-0 flex-1 flex-col gap-space-xl">{children}</div>
        </div>
      </PageBody>
    </PageMain>
  );
}

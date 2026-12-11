import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleActions, ONGLETS_ACTIONS } from "@/features/actions/module-actions";
import { ActionsSuivies } from "@/features/actions/onglets-suivi";
import { NonBranche } from "@/features/commun/elements-suivi";
import { getSuiviActions } from "@/lib/api/actions";
import { modeApi } from "@/lib/server/backend";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mes actions · Suivies par moi") };
}

export default async function Page() {
  const suivi = modeApi() ? null : await getSuiviActions();
  return (
    <PageMain>
      <ModuleActions actif={ONGLETS_ACTIONS.suivies}>
        {() => (suivi ? <ActionsSuivies donnees={suivi} /> : <NonBranche icone="visibility" titre="Suivies par moi" texte="Les actions que vous avez créées ou déléguées s’afficheront ici dès que l’API les servira." />)}
      </ModuleActions>
    </PageMain>
  );
}

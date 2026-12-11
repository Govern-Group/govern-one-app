import { getReglagesOrganisation } from "@/lib/api/organisation-reelle";
import { SortieServiceApi, SousTraitantsApi } from "./organisation-api";

/** Offre : sous-traitants de la plateforme et sortie du service en cours. */
export async function ReglagesContratOrganisation() {
  const r = await getReglagesOrganisation();
  return (
    <>
      {r.sortie && <SortieServiceApi sortie={r.sortie} />}
      {r.sousTraitants && <SousTraitantsApi sousTraitants={r.sousTraitants} />}
    </>
  );
}

import { cacheLife } from "next/cache";
import { registreDelegations } from "@/mocks/data/gouvernance-delegations";
import { getFiliales, getUtilisateurs } from "@/lib/api/organisation";
import type { RegistreDelegations } from "@/types/gouvernance-delegations";

/**
 * Registre des délégations de pouvoirs et de signature du groupe.
 * Les délégataires présents dans l'annuaire reprennent la fonction de leur fiche collaborateur.
 */
export async function getRegistreDelegations(): Promise<RegistreDelegations> {
  "use cache";
  cacheLife("hours");
  const [filiales, utilisateurs] = await Promise.all([getFiliales(), getUtilisateurs()]);
  const acteurs = registreDelegations.acteurs.map((a) => {
    const u = a.utilisateurId ? utilisateurs.find((x) => x.id === a.utilisateurId) : undefined;
    return u ? { ...a, initiales: u.initiales, fonction: u.fonction } : a;
  });
  const entites = [{ id: "groupe" as const, libelle: "Groupe Atlantique" }, ...filiales.map((f) => ({ id: f.id, libelle: f.nomCourt }))];
  return { ...registreDelegations, acteurs, entites };
}

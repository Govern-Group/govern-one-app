import { cacheLife } from "next/cache";
import { filiales, utilisateurs } from "@/mocks/data/organisation";
import type { FilialeId } from "@/types/commun";

export async function getFiliales() {
  "use cache";
  cacheLife("max");
  return filiales;
}

export async function getFiliale(id: FilialeId) {
  "use cache";
  cacheLife("max");
  return filiales.find((f) => f.id === id) ?? null;
}

export async function getUtilisateurs() {
  "use cache";
  cacheLife("max");
  return utilisateurs;
}

export async function getUtilisateur(id: string) {
  "use cache";
  cacheLife("max");
  return utilisateurs.find((u) => u.id === id) ?? null;
}

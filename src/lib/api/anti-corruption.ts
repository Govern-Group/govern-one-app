import { cacheLife } from "next/cache";
import { consoleSignalements, espaceDeclarations } from "@/mocks/data/anti-corruption";

/** Espace collaborateur : campagne, brouillon de déclaration de cadeau et historique. */
export async function getEspaceDeclarations() {
  "use cache";
  cacheLife("hours");
  return espaceDeclarations;
}

/** Console Déontologue : registre des signalements et dossiers d'investigation. */
export async function getConsoleSignalements() {
  "use cache";
  cacheLife("minutes");
  return consoleSignalements;
}

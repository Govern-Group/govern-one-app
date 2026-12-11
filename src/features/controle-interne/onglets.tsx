import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import type { CompteursControleInterne } from "@/types/controle-interne";
import { getT } from "@/i18n/serveur";

type IdOnglet = "bibliotheque" | "tests" | "deficiences" | "csa" | "matrice";

const VUES: { id: IdOnglet; libelle: string; icone: string; href?: string }[] = [
  { id: "bibliotheque", libelle: "Bibliothèque des contrôles", icone: "inventory_2" },
  { id: "tests", libelle: "Plan de tests", icone: "fact_check", href: "/controle-interne/tests" },
  { id: "deficiences", libelle: "Déficiences & Remédiations", icone: "report_problem" },
  { id: "csa", libelle: "Auto-évaluation (CSA)", icone: "checklist" },
  { id: "matrice", libelle: "Matrice risques-contrôles (RCM)", icone: "grid_view", href: "/controle-interne/matrice" },
];

function pastille(id: IdOnglet, compteurs: CompteursControleInterne, actif: boolean) {
  if (id === "bibliotheque") return String(compteurs.controles);
  if (id === "tests") return actif ? compteurs.testsLibelle : String(compteurs.tests);
  if (id === "deficiences") return String(compteurs.deficiences);
  if (id === "csa") return String(compteurs.csa);
  return undefined;
}

/** Onglets du module Contrôle interne, identiques sur le plan de tests et la matrice. */
export async function OngletsControleInterne({ actif, compteurs }: { actif: IdOnglet; compteurs: CompteursControleInterne }) {
  const t = await getT();
  const bientot = "Cette vue du module Contrôle interne sera disponible prochainement.";
  return (
    <BarreOnglets label={t("Vues du contrôle interne")}>
      {VUES.map((o) => {
        const estActif = o.id === actif;
        const classes = classeOnglet(estActif);
        const valeur = pastille(o.id, compteurs, estActif);
        const contenu = (
          <>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>{t(o.libelle)}</span>
            {valeur && <PastilleOnglet actif={estActif}>{valeur}</PastilleOnglet>}
          </>
        );
        if (o.href) {
          return (
            <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={classes}>
              {contenu}
            </Link>
          );
        }
        return (
          <ToastButton key={o.id} toast={t(o.libelle)} toastDescription={bientot} toastTone="info" className={classes}>
            {contenu}
          </ToastButton>
        );
      })}
    </BarreOnglets>
  );
}

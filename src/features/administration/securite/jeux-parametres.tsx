import Link from "next/link";
import { Carte, Tableau } from "@/features/commun/blocs-module";
import { Badge } from "@/components/ui";
import { jour } from "@/lib/api/brut";
import { getJeuxParametres } from "@/lib/api/parametres-reels";
import { getT } from "@/i18n/serveur";

/** Jeux versionnés par périmètre (clé suffixée) : leur version en vigueur se lit sur l’écran du périmètre. */
const PAR_PERIMETRE: Record<string, { libelle: string; href: string }> = {
  "risk-method": { libelle: "Par entité", href: "/risques/methode" },
  "kri-thresholds": { libelle: "Par indicateur", href: "/risques/kri" },
};

/** Jeux de paramètres du client : chaque modification passe par une nouvelle version approuvée à plusieurs. */
export async function JeuxParametres() {
  const t = await getT();
  const jeux = await getJeuxParametres();
  if (!jeux) return null;
  return (
    <Carte titre={t("Jeux de paramètres")} sous={t("Réglages versionnés : une nouvelle version n’entre en vigueur qu’après les approbations exigées, à sa date d’effet.")}>
      <Tableau
        colonnes={[t("Jeu"), t("Lot"), t("Approbations exigées"), t("En vigueur")]}
        vide={t("Aucun jeu de paramètres déclaré.")}
        lignes={jeux.map((j) => ({
          cle: j.cle,
          cellules: [
            <div key="j" className="flex flex-col">
              <span className="font-semibold">{j.libelle}</span>
              <code className="text-label-sm text-on-surface-variant">{j.cle}</code>
            </div>,
            <span key="l" className="tabular">
              {j.lot}
            </span>,
            <span key="a" className="tabular">
              {j.approbations}
            </span>,
            PAR_PERIMETRE[j.cle] && j.enVigueur.etat !== "active" ? (
              <Link key="v" href={PAR_PERIMETRE[j.cle].href} className="text-label-sm font-semibold text-primary-container">
                {PAR_PERIMETRE[j.cle].libelle}
              </Link>
            ) : j.enVigueur.etat === "active" ? (
              <span key="v" className="tabular">
                v{j.enVigueur.version}
                {j.enVigueur.depuis ? ` depuis le ${jour(j.enVigueur.depuis)}` : ""}
              </span>
            ) : j.enVigueur.etat === "restreint" ? (
              <Badge key="v" tone="neutral">
                Non consultable avec vos droits
              </Badge>
            ) : (
              <Badge key="v" tone="warning">
                Aucune version en vigueur
              </Badge>
            ),
          ],
        }))}
      />
    </Carte>
  );
}

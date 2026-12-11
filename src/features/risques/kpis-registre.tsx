import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { RisqueDetaille, SyntheseRegistre } from "@/types/risques";
import { getT } from "@/i18n/serveur";

const NIVEAUX: { id: NiveauRisque; libelle: string; barre: string; filet: string }[] = [
  { id: "critique", libelle: "Critiques", barre: "bg-risk-critique", filet: "border-risk-critique" },
  { id: "eleve", libelle: "Élevés", barre: "bg-risk-eleve", filet: "border-risk-eleve" },
  { id: "modere", libelle: "Modérés", barre: "bg-risk-modere", filet: "border-risk-modere" },
  { id: "faible", libelle: "Faibles", barre: "bg-risk-faible", filet: "border-risk-faible" },
];

const SURTITRE = "text-caption font-semibold tracking-wider uppercase";

/** « 88,4 % » → 88.4 ; « – » → null. */
function pourcentage(valeur: string) {
  const n = Number.parseFloat(valeur.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? Math.min(100, n) : null;
}

type Ton = "succes" | "danger" | "neutre" | "marque";
const PASTILLE: Record<Ton, string> = {
  succes: "bg-success-tint text-success",
  danger: "bg-danger-tint text-danger",
  neutre: "bg-surface-container-low text-outline",
  marque: "bg-forest-tint text-forest",
};

/** Une ligne de la colonne d'indicateurs : pastille, intitulé et détail, valeur et lien d'action. */
function Ligne({
  icone,
  ton,
  titre,
  detail,
  valeur,
  vide,
  lien,
  progression,
}: {
  icone: string;
  ton: Ton;
  titre: string;
  detail: ReactNode;
  valeur: ReactNode;
  vide?: boolean;
  lien: { href: string; libelle: string };
  progression?: number | null;
}) {
  return (
    <div className="grid flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-space-md border-line px-space-lg py-space-md not-first:border-t">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", PASTILLE[ton])}>
        <span className="material-symbols-outlined text-icon-md">{icone}</span>
      </span>
      <div className="min-w-0">
        <p className="text-label-md font-semibold text-on-surface">{titre}</p>
        <p className="text-caption text-on-surface-variant">{detail}</p>
        {progression != null && (
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-forest-tint">
            <div className="h-full rounded-full bg-primary-container" style={{ width: `${progression}%` }} />
          </div>
        )}
      </div>
      <div className="text-right">
        <p className={cn("text-headline-sm font-bold tabular", vide ? "text-outline" : ton === "danger" ? "text-danger" : "text-forest-darker")}>{valeur}</p>
        <Link href={lien.href} className="inline-flex items-center gap-0.5 text-caption font-semibold text-forest hover:underline">
          {lien.libelle}
          <span className="material-symbols-outlined text-icon-xs">arrow_forward</span>
        </Link>
      </div>
    </div>
  );
}

/** Synthèse du registre : profil résiduel à gauche, appétence du Conseil, couverture des contrôles et campagne de revue en colonne. */
export async function KpisRegistre({ risques, synthese }: { risques: RisqueDetaille[]; synthese: SyntheseRegistre }) {
  const t = await getT();
  const cotes = risques.filter((r) => r.residuel.score > 0);
  const compte = (n: NiveauRisque) => cotes.filter((r) => r.residuel.niveau === n).length;
  const repartition = NIVEAUX.map((n) => ({ ...n, nombre: compte(n.id) }));
  const critiques = compte("critique");
  const seuil = synthese.seuilCritiques;
  const ecart = critiques - seuil;
  const horsAppetence = risques.filter((r) => r.depassementAppetence);
  const variation = risques.length - synthese.totalPrecedent;
  const nonCotes = risques.length - cotes.length;
  const { couverture: cv, campagne: cp } = synthese;
  const tauxCouverture = pourcentage(cv.taux);
  const tauxCampagne = pourcentage(cp.taux);

  return (
    <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[1.35fr_1fr]">
      <section className="flex min-w-0 flex-col gap-space-lg rounded-xl bg-forest-darker p-space-xl text-on-primary">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <p className={cn(SURTITRE, "text-primary-fixed-dim")}>{t("Profil de risque résiduel")}</p>
          <Link href="/risques/cartographie" className="inline-flex items-center gap-1 text-label-sm font-semibold text-secondary-fixed hover:underline">
            {t("Voir la cartographie")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        </div>
        <div className="flex flex-wrap items-baseline gap-space-sm">
          <span className="text-headline-xl leading-none font-bold tracking-tight tabular">{risques.length}</span>
          <span className="text-body-md text-forest-tint">{t("risques actifs")}</span>
          {variation !== 0 && (
            <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-caption font-semibold text-forest-darker tabular">
              {t("{variation} vs N-1", { variation: variation > 0 ? `+${variation}` : variation })}
            </span>
          )}
          {nonCotes > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-risk-modere/15 px-2 py-0.5 text-caption font-semibold text-risk-modere tabular">
              <span className="material-symbols-outlined text-icon-xs">pending</span>
              {t("{n} non coté(s)", { n: nonCotes })}
            </span>
          )}
        </div>
        <div
          role="img"
          aria-label={t("Répartition par niveau résiduel : {detail}", { detail: repartition.map((n) => `${n.nombre} ${t(n.libelle).toLowerCase()}`).join(", ") })}
          className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-forest-dark"
        >
          {repartition
            .filter((n) => n.nombre > 0)
            .map((n) => (
              <div key={n.id} className={n.barre} style={{ flexGrow: n.nombre }} />
            ))}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-space-md sm:grid-cols-4">
          {repartition.map((n) => (
            <div key={n.id} className={cn("border-l-2 pl-space-sm", n.filet)}>
              <p className="text-caption text-primary-fixed-dim">{t(n.libelle)}</p>
              <p className="mt-0.5 text-headline-sm font-bold tabular">{n.nombre}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border bg-surface-container-lowest shadow-hairline", ecart > 0 ? "border-danger-line" : "border-line")}>
        <Ligne
          icone={ecart > 0 ? "warning" : "verified"}
          ton={ecart > 0 ? "danger" : "succes"}
          titre={t("Appétence du Conseil")}
          detail={
            ecart > 0
              ? [
                  t("+{ecart} au-delà du seuil (≤ {seuil})", { ecart, seuil }),
                  horsAppetence.length > 0 &&
                    horsAppetence
                      .slice(0, 3)
                      .map((r) => r.reference ?? r.id)
                      .join(", "),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : t("Seuil : ≤ {seuil} critique — respecté", { seuil })
          }
          valeur={t("{n} critique(s)", { n: critiques })}
          lien={{ href: "/risques/cartographie", libelle: ecart > 0 ? t("Voir les risques") : t("Ajuster le seuil") }}
        />
        <Ligne
          icone="shield"
          ton={tauxCouverture === null ? "neutre" : "marque"}
          titre={t("Couverture par les contrôles")}
          detail={tauxCouverture === null ? t("Aucun contrôle efficace rattaché") : [t("{n} risques couverts", { n: cv.risquesCouverts }), cv.variation].filter(Boolean).join(" · ")}
          valeur={tauxCouverture === null ? t("Non mesurée") : cv.taux}
          vide={tauxCouverture === null}
          progression={tauxCouverture}
          lien={{ href: "/controle-interne/matrice", libelle: tauxCouverture === null ? t("Rattacher des contrôles") : t("Voir les contrôles") }}
        />
        <Ligne
          icone="event_repeat"
          ton={tauxCampagne === null ? "neutre" : "marque"}
          titre={tauxCampagne === null ? t("Campagne de revue") : t(cp.libelle)}
          detail={
            tauxCampagne === null
              ? cp.revuesEnCours > 0
                ? t("{n} revues en validation", { n: cp.revuesEnCours })
                : t("Aucune campagne en cours")
              : [cp.echeance, t("{n} revues en validation", { n: cp.revuesEnCours }), cp.cloture].filter(Boolean).join(" · ")
          }
          valeur={tauxCampagne === null ? t("Aucune") : cp.taux}
          vide={tauxCampagne === null}
          progression={tauxCampagne}
          lien={{ href: "/risques/campagnes", libelle: tauxCampagne === null ? t("Préparer une campagne") : t("Suivre la campagne") }}
        />
      </section>
    </div>
  );
}

"use client";

import { cn } from "@/lib/cn";
import type { EthiqueApi, ReglagesEntite } from "@/lib/api/ethique-reel";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { CARTE_G, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau } from "@/features/controle-interne/elements-ci";
import { Avatar } from "@/features/audits/elements-audit";
import { jourFr, montantFr } from "./elements-ethique";
import { operationEthique } from "./actions-ethique";
import { useT } from "@/i18n/client";

const complets = (r: ReglagesEntite) => r.declaration !== null && r.approbation !== null && r.plafond !== null;

export function Designer({ donnees, principal }: { donnees: EthiqueApi; principal?: boolean }) {
  const { designation: d, personnes } = donnees;
  return (
    <Op
      op="designation"
      titre="Désigner les porteurs du dispositif"
      bouton={d.titulaireId ? "Modifier la désignation" : "Désigner"}
      icone="badge"
      petit={!principal}
      principal={principal}
      description="Le responsable et son suppléant pilotent le dispositif ; les référents reçoivent les signalements."
      action={operationEthique}
      champs={[
        { nom: "holderId", label: "Responsable", type: "choix", options: optionsPersonnes(personnes, "Choisir"), defaut: d.titulaireId, requis: true, demi: true },
        { nom: "deputyId", label: "Suppléant", type: "choix", options: optionsPersonnes(personnes, "Aucun"), defaut: d.suppleantId, demi: true },
        { nom: "referents", label: "Référents (identifiants)", defaut: d.referentIds.join(", "), aide: "Séparés par des virgules." },
      ]}
    />
  );
}

function ModifierSeuils({ r }: { r: ReglagesEntite }) {
  return (
    <Op
      op="reglages"
      titre={`Seuils · ${r.entite}`}
      bouton={complets(r) ? "Modifier" : "Fixer"}
      icone="tune"
      petit
      action={operationEthique}
      caches={{ entityId: r.entiteId }}
      champs={[
        { nom: "currency", label: "Devise", defaut: r.devise || "XOF", requis: true, demi: true },
        {
          nom: "approverMode",
          label: "Approbateur",
          type: "choix",
          defaut: r.approbateur || "manager",
          options: [
            { value: "manager", label: "Responsable hiérarchique" },
            { value: "compliance", label: "Conformité" },
          ],
          demi: true,
        },
        { nom: "declarationThreshold", label: "Seuil de déclaration", defaut: r.declaration?.toString(), requis: true, demi: true },
        { nom: "approvalThreshold", label: "Seuil d’approbation", defaut: r.approbation?.toString(), requis: true, demi: true },
        { nom: "annualCapPerThirdParty", label: "Plafond annuel par tiers", defaut: r.plafond?.toString(), requis: true },
        ...(r.version ? [{ nom: "reason", label: "Motif de la modification", type: "zone" as const, motif: true, requis: true }] : []),
      ]}
    />
  );
}

export function DispositifApi({ donnees }: { donnees: EthiqueApi }) {
  const t = useT();
  const { designation: d, reglages, conservationMois } = donnees;
  const points: [string, boolean, string][] = [
    ["Responsable désigné", !!d.titulaireId, d.titulaire],
    ["Suppléant désigné", !!d.suppleantId, d.suppleant],
    ["Référents désignés", d.referentIds.length > 0, t("{n} référent(s)", { n: d.referentIds.length })],
    ["Seuils fixés pour chaque entité", reglages.length > 0 && reglages.every(complets), t("{a} sur {b}", { a: reglages.filter(complets).length, b: reglages.length })],
    ["Conservation des signalements définie", conservationMois !== null, conservationMois !== null ? t("{n} mois", { n: conservationMois }) : ""],
  ];
  const faits = points.filter((p) => p[1]).length;

  return (
    <>
      <div className="grid gap-space-md lg:grid-cols-[1.2fr_1fr]">
        <CarteAnneau pct={Math.round((faits / points.length) * 100)} titre={t("Complétude du dispositif")} detail={t("{a} points sur {b}", { a: faits, b: points.length })} />
        <section className={cn(CARTE_G, "p-space-lg")}>
          <ul className="flex flex-col gap-space-xs">
            {points.map(([l, ok, v]) => (
              <li key={l} className="flex items-center gap-space-sm text-body-sm">
                <span className={cn("material-symbols-outlined text-icon-sm", ok ? "text-success" : "text-outline")}>{ok ? "check_circle" : "radio_button_unchecked"}</span>
                <span className={cn("flex-1", ok ? "text-ink" : "text-on-surface-variant")}>{t(l)}</span>
                {v && <span className="text-label-sm text-on-surface-variant">{v}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid items-start gap-space-md xl:grid-cols-2">
        <section className={cn(CARTE_G, "p-space-lg")}>
          <div className="flex items-center gap-space-sm">
            <h2 className={cn(TITRE_G, "flex-1")}>{t("Désignation")}</h2>
            <Designer donnees={donnees} />
          </div>
          <ul className="mt-space-md flex flex-col gap-space-sm">
            {(
              [
                ["Responsable", d.titulaire, "Pilote le dispositif et rend compte à l’organe de gouvernance."],
                ["Suppléant", d.suppleant, "Remplace le responsable en son absence."],
              ] as const
            ).map(([r, n, a]) => (
              <li key={r} className="flex items-center gap-space-md rounded-xl bg-surface-container-low p-space-md">
                {n ? <Avatar nom={n} /> : <span className="material-symbols-outlined text-icon-lg text-outline">person_off</span>}
                <p className="min-w-0 flex-1">
                  <span className="block text-label-sm font-semibold uppercase tracking-wide text-outline">{t(r)}</span>
                  <span className="block text-body-sm font-semibold text-ink">{n || t("Non désigné")}</span>
                  <span className="text-label-sm text-on-surface-variant">{t(a)}</span>
                </p>
              </li>
            ))}
            <li className="rounded-xl bg-surface-container-low p-space-md">
              <span className="block text-label-sm font-semibold uppercase tracking-wide text-outline">{t("Référents signalement")}</span>
              <span className="mt-space-xs flex flex-wrap gap-space-xs">
                {d.referents.length ? (
                  d.referents.map((n) => (
                    <span key={n} className="inline-flex items-center gap-space-xs rounded-full border border-line bg-surface-container-lowest py-0.5 pl-0.5 pr-space-sm text-body-sm">
                      <Avatar nom={n} petit />
                      {n}
                    </span>
                  ))
                ) : (
                  <span className="text-body-sm text-on-surface-variant">{d.referentIds.length ? t("{n} référent(s)", { n: d.referentIds.length }) : t("Aucun référent")}</span>
                )}
              </span>
            </li>
          </ul>
        </section>

        <section className={cn(CARTE_G, "p-space-lg")}>
          <div className="flex items-center gap-space-sm">
            <h2 className={cn(TITRE_G, "flex-1")}>{t("Conservation des signalements")}</h2>
            <Op
              op="conservation"
              titre="Durée de conservation des signalements clos"
              bouton={conservationMois !== null ? "Modifier" : "Définir"}
              icone="auto_delete"
              petit
              description="À l’échéance, le dossier est détruit et un certificat de destruction est émis."
              action={operationEthique}
              champs={[
                { nom: "months", label: "Durée (mois)", type: "nombre", defaut: conservationMois?.toString() ?? "60", requis: true, aide: "Entre 1 et 360 mois." },
                { nom: "reason", label: "Motif", type: "zone", motif: true, requis: true },
              ]}
            />
          </div>
          <div className="mt-space-md flex items-center gap-space-md rounded-xl bg-surface-container-low p-space-lg">
            <span className="material-symbols-outlined text-icon-lg text-forest">auto_delete</span>
            <p>
              <span className="tabular block text-headline-sm font-bold text-ink">{conservationMois !== null ? t("{n} mois", { n: conservationMois }) : t("Non définie")}</span>
              <span className="text-body-sm text-on-surface-variant">{t("Après la clôture, puis destruction certifiée du dossier.")}</span>
            </p>
          </div>
          <ol className="mt-space-md flex items-center gap-space-xs text-label-sm text-on-surface-variant">
            {["Clôture", "Conservation", "Destruction", "Certificat"].map((e, i) => (
              <li key={e} className="flex items-center gap-space-xs">
                <span className="rounded-full bg-surface-container-high px-2 py-0.5 font-semibold">{t(e)}</span>
                {i < 3 && <span className="material-symbols-outlined text-icon-xs">arrow_forward</span>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={cn(CARTE_G, "min-w-0 overflow-hidden")}>
        <div className="p-space-lg">
          <h2 className={TITRE_G}>{t("Seuils par entité")}</h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Chaque modification crée une version ; les déclarations gardent la version en vigueur à leur date.")}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-body-sm">
            <thead>
              <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th className="px-space-md py-space-sm font-semibold">{t("Entité")}</th>
                <th className="px-space-md py-space-sm text-right font-semibold">{t("Déclaration")}</th>
                <th className="px-space-md py-space-sm text-right font-semibold">{t("Approbation")}</th>
                <th className="px-space-md py-space-sm text-right font-semibold">{t("Plafond / tiers / an")}</th>
                <th className="px-space-md py-space-sm font-semibold">{t("Approbateur")}</th>
                <th className="px-space-md py-space-sm font-semibold">{t("Version")}</th>
                <th className="px-space-md py-space-sm" />
              </tr>
            </thead>
            <tbody>
              {reglages.map((r) => (
                <tr key={r.entiteId} className="border-t border-line">
                  <td className="px-space-md py-space-sm font-semibold text-ink">{r.entite}</td>
                  {complets(r) ? (
                    <>
                      <td className="tabular px-space-md py-space-sm text-right">{montantFr(r.declaration, r.devise)}</td>
                      <td className="tabular px-space-md py-space-sm text-right">{montantFr(r.approbation, r.devise)}</td>
                      <td className="tabular px-space-md py-space-sm text-right">{montantFr(r.plafond, r.devise)}</td>
                      <td className="px-space-md py-space-sm">{t(r.approbateur === "compliance" ? "Conformité" : "Responsable hiérarchique")}</td>
                      <td className="px-space-md py-space-sm text-on-surface-variant">
                        v{r.version}
                        {r.majLe && ` · ${jourFr(r.majLe)}`}
                      </td>
                    </>
                  ) : (
                    <td colSpan={5} className="px-space-md py-space-sm">
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-tint px-2 py-0.5 text-label-sm font-semibold text-warning">
                        <span className="material-symbols-outlined text-regular">warning</span>
                        {t("Seuils non fixés")}
                      </span>
                    </td>
                  )}
                  <td className="px-space-md py-space-sm text-right">
                    <ModifierSeuils r={r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

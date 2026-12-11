"use client";

import { useState } from "react";
import {
  CARTE,
  Action,
  BOUTON,
  Cellule,
  Champs,
  Chronologie,
  Encadre,
  Lab,
  ListeDetail,
  PanneauDetail,
  Pastille,
  Ref,
  Segments,
  TableSuivi,
} from "@/features/commun/elements-suivi";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type {
  EnvoiPlanifie,
  ExportJournal,
  ModeleRapport,
  RapportASigner,
  RapportGenere,
} from "@/types/rapports";
import { useT } from "@/i18n/client";

/* -------------------------------------------------------------------- Modèles */

const ETAPES_GENERATION = [
  "Périmètre",
  "Période",
  "Sections",
  "Format",
] as const;

export function ModelesRapport({
  modeles,
  derniers,
}: {
  modeles: ModeleRapport[];
  derniers: Record<string, string>;
}) {
  const t = useT();
  const [choix, setChoix] = useState(modeles[0]?.id);
  const [etape, setEtape] = useState(0);
  const modele = modeles.find((m) => m.id === choix);
  return (
    <ListeDetail
      detail={
        modele && (
          <PanneauDetail label="Générer un rapport">
            <div>
              <Lab>Générer à partir du modèle</Lab>
              <h2 className="mt-1 text-headline-sm font-semibold text-ink">
                {t(modele.titre)}
              </h2>
              {modele.reference && (
                <p className="text-label-sm text-on-surface-variant">
                  {t(modele.reference)}
                </p>
              )}
            </div>
            <ol className="grid grid-cols-4 gap-1 text-center text-caption">
              {ETAPES_GENERATION.map((e, i) => (
                <li key={e}>
                  <button
                    type="button"
                    onClick={() => setEtape(i)}
                    className={cn(
                      "w-full",
                      i === etape
                        ? "font-semibold text-primary"
                        : "text-on-surface-variant",
                    )}
                  >
                    <span
                      className={cn(
                        "mb-1.5 block h-1 rounded-full",
                        i <= etape
                          ? "bg-primary-container"
                          : "bg-surface-container-high",
                      )}
                    />
                    {i + 1}. {t(e)}
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex min-h-40 flex-col gap-space-sm text-body-sm">
              {etape === 0 &&
                [
                  "Groupe consolidé",
                  "Filiale Sénégal",
                  "Filiale Côte d’Ivoire",
                  "Filiale Cameroun",
                ].map((e, i) => (
                  <label
                    key={e}
                    className="flex items-center gap-space-sm rounded-lg border border-line px-space-sm py-2"
                  >
                    <input
                      type="checkbox"
                      defaultChecked={i === 0}
                      className="accent-primary-container"
                    />
                    {t(e)}
                  </label>
                ))}
              {etape === 1 &&
                [
                  "Exercice 2025",
                  "Premier trimestre 2025",
                  "Mois en cours",
                  "Période personnalisée",
                ].map((e, i) => (
                  <label
                    key={e}
                    className="flex items-center gap-space-sm rounded-lg border border-line px-space-sm py-2"
                  >
                    <input
                      type="radio"
                      name="periode"
                      defaultChecked={i === 0}
                      className="accent-primary-container"
                    />
                    {t(e)}
                  </label>
                ))}
              {etape === 2 &&
                [
                  "Synthèse de direction",
                  "Indicateurs clés",
                  "Risques majeurs",
                  "Actions en retard",
                  "Constats d’audit",
                  "Notice méthodologique",
                ].map((e, i) => (
                  <label
                    key={e}
                    className="flex items-center gap-space-sm rounded-lg border border-line px-space-sm py-2"
                  >
                    <input
                      type="checkbox"
                      defaultChecked={i !== 4}
                      className="accent-primary-container"
                    />
                    {t(e)}
                  </label>
                ))}
              {etape === 3 &&
                ["PDF scellé", "Word", "Excel", "XBRL"].map((e, i) => (
                  <label
                    key={e}
                    className="flex items-center gap-space-sm rounded-lg border border-line px-space-sm py-2"
                  >
                    <input
                      type="radio"
                      name="format"
                      defaultChecked={i === 0}
                      className="accent-primary-container"
                    />
                    {t(e)}
                  </label>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-space-sm">
              <button
                type="button"
                className={BOUTON.secondaire}
                disabled={etape === 0}
                onClick={() => setEtape(etape - 1)}
              >
                {t("Précédent")}
              </button>
              {etape < ETAPES_GENERATION.length - 1 ? (
                <button
                  type="button"
                  className={BOUTON.principal}
                  onClick={() => setEtape(etape + 1)}
                >
                  {t("Suivant")}
                </button>
              ) : (
                <Action
                  variante="principal"
                  icone="play_arrow"
                  toast="Génération lancée"
                  detail="Le rapport apparaîtra dans l’onglet Rapports générés, en brouillon."
                >
                  Générer
                </Action>
              )}
            </div>
          </PanneauDetail>
        )
      }
    >
      <div className="grid gap-space-md sm:grid-cols-2 2xl:grid-cols-3">
        {modeles.map((m) => {
          const actif = m.id === choix;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={actif}
              onClick={() => {
                setChoix(m.id);
                setEtape(0);
              }}
              className={cn(
                CARTE,
                "flex flex-col gap-space-sm p-space-lg text-left transition-colors hover:border-forest-secondary",
                actif &&
                  "border-primary-container ring-1 ring-primary-container",
              )}
            >
              <span className="flex items-start justify-between gap-space-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-tint text-forest">
                  <span className="material-symbols-outlined text-icon-lg">
                    {m.icone}
                  </span>
                </span>
                <Pastille ton="muted">{t(m.frequence)}</Pastille>
              </span>
              <span className="text-body-md font-semibold text-ink">
                {t(m.titre)}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {t(m.description)}
              </span>
              <span className="mt-auto pt-space-xs text-caption text-outline">
                {derniers[m.id]
                  ? t("Dernier : {date}", { date: derniers[m.id] })
                  : t("Jamais généré")}
              </span>
            </button>
          );
        })}
      </div>
    </ListeDetail>
  );
}

/* ---------------------------------------------------------- Rapports générés */

export function RapportsGeneres({ rapports }: { rapports: RapportGenere[] }) {
  const t = useT();
  const [choix, setChoix] = useState(rapports[0]?.ref);
  const r = rapports.find((x) => x.ref === choix);
  const fige = r?.statut.startsWith("Figé");
  return (
    <ListeDetail
      detail={
        r && (
          <PanneauDetail label="Détail du rapport">
            <div className="flex flex-col gap-space-xs">
              <span className="flex flex-wrap gap-space-xs">
                <Ref>{r.ref}</Ref>
                <Pastille ton="outline">{r.version}</Pastille>
                <Pastille ton={r.ton}>{t(r.statut)}</Pastille>
              </span>
              <h2 className="text-headline-sm font-semibold text-ink">
                {t(r.titre)}
              </h2>
            </div>
            <Champs
              elements={[
                { libelle: "Périmètre", valeur: r.perimetre },
                { libelle: "Période", valeur: r.periode },
                { libelle: "Généré par", valeur: r.auteur },
                { libelle: "Formats", valeur: r.formats },
              ]}
            />
            <div className="flex flex-col gap-space-sm">
              <Lab>Historique</Lab>
              <Chronologie
                etapes={r.historique.map((h) => ({
                  titre: h.quoi,
                  detail: h.quand,
                  etat: "fait",
                }))}
              />
            </div>
            {fige && (
              <Encadre icone="lock" ton="neutre">
                {t(
                  "Rapport figé : il ne se modifie plus. Une correction passe par un erratum, qui crée une nouvelle version liée.",
                )}
              </Encadre>
            )}
            <div className="grid grid-cols-2 gap-space-sm">
              {fige ? (
                <Action
                  icone="edit_note"
                  toast="Erratum préparé"
                  detail="Une version corrigée est créée en brouillon ; la version signée reste consultable."
                  ton="info"
                >
                  Erratum
                </Action>
              ) : (
                <Action
                  icone="send"
                  toast="Soumis à validation"
                  detail="Le valideur désigné est prévenu."
                  ton="info"
                >
                  Soumettre
                </Action>
              )}
              <Action
                variante="principal"
                icone="download"
                toast="Téléchargement lancé"
                detail="L’export est tracé dans le journal des exports."
              >
                Télécharger
              </Action>
            </div>
          </PanneauDetail>
        )
      }
    >
      <TableSuivi
        titre="Rapports générés"
        colonnes={[
          { libelle: "Rapport" },
          { libelle: "Périmètre" },
          { libelle: "Généré" },
          { libelle: "Formats" },
          { libelle: "Statut" },
        ]}
        vide="Aucun rapport généré."
        onLigne={setChoix}
        lignes={rapports.map((x) => ({
          cle: x.ref,
          selectionnee: x.ref === choix,
          cellules: [
            <Cellule
              key="r"
              reference={x.ref}
              titre={x.titre}
              sous={`${x.version} · ${x.periode}`}
            />,
            x.perimetre,
            <span key="g" className="flex flex-col">
              <span className="tabular">{t(x.genereLe)}</span>
              <span className="text-label-sm text-on-surface-variant">
                {x.auteur}
              </span>
            </span>,
            <span key="f" className="text-label-sm">
              {t(x.formats)}
            </span>,
            <Pastille key="s" ton={x.ton}>
              {t(x.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* --------------------------------------------------------- À valider & signer */

const CIRCUIT = ["Rédaction", "Revue", "Validation", "Signature"];

export function RapportsASigner({ rapports }: { rapports: RapportASigner[] }) {
  const t = useT();
  const [choix, setChoix] = useState(rapports[0]?.ref);
  const r = rapports.find((x) => x.ref === choix);
  return (
    <ListeDetail
      detail={
        r && (
          <PanneauDetail
            label={
              r.action === "Signer" ? "Signer et figer" : "Valider le rapport"
            }
          >
            <div>
              <Lab>
                {r.action === "Signer"
                  ? "Signer et figer"
                  : "Valider le rapport"}
              </Lab>
              <h2 className="mt-1 text-headline-sm font-semibold text-ink">
                {t(r.titre)}
              </h2>
            </div>
            <ul className="flex flex-col gap-space-sm text-body-sm">
              {[
                "Toutes les sections sont renseignées",
                "Les chiffres sont figés à la date d’instantané",
                r.action === "Signer"
                  ? "Validé par une autre personne que l’auteur"
                  : "Relu par une autre personne que l’auteur",
              ].map((c) => (
                <li key={c} className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-icon-md text-success">
                    check_circle
                  </span>
                  {t(c)}
                </li>
              ))}
            </ul>
            {r.action === "Signer" ? (
              <Encadre icone="verified" ton="info">
                {t(
                  "La signature scelle le PDF (empreinte SHA-256, horodatage) : le rapport ne pourra plus être modifié.",
                )}
              </Encadre>
            ) : (
              <textarea
                rows={3}
                placeholder={t("Commentaire pour l’auteur (facultatif)")}
                className="rounded-lg border border-line bg-surface-container-lowest p-space-sm text-body-sm focus:ring-1 focus:ring-primary-container focus:outline-hidden"
              />
            )}
            <div className="grid grid-cols-2 gap-space-sm">
              <Action
                icone="undo"
                toast="Rapport renvoyé"
                detail="L’auteur est prévenu avec votre commentaire."
                ton="warning"
              >
                Renvoyer
              </Action>
              <Action
                variante="principal"
                icone={r.action === "Signer" ? "draw" : "check"}
                toast={
                  r.action === "Signer"
                    ? "Rapport signé et figé"
                    : "Rapport validé"
                }
                detail={
                  r.action === "Signer"
                    ? "Le PDF scellé est disponible dans les rapports générés."
                    : "Le rapport passe à la signature."
                }
              >
                {t(r.action)}
              </Action>
            </div>
          </PanneauDetail>
        )
      }
    >
      {rapports.length === 0 ? (
        <p
          className={cn(
            CARTE,
            "px-space-lg py-space-xl text-center text-body-sm text-on-surface-variant",
          )}
        >
          {t("Aucun rapport n’attend votre validation ou votre signature.")}
        </p>
      ) : (
        rapports.map((x) => (
          <article
            key={x.ref}
            onClick={() => setChoix(x.ref)}
            className={cn(
              CARTE,
              "flex cursor-pointer flex-col gap-space-md p-space-lg transition-colors hover:bg-surface-container-low",
              x.ref === choix &&
                "border-primary-container ring-1 ring-primary-container",
            )}
          >
            <header className="flex flex-wrap items-start justify-between gap-space-sm">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="flex flex-wrap gap-space-xs">
                  <Ref>{x.ref}</Ref>
                  <Pastille ton={x.ton}>{t(x.statut)}</Pastille>
                </span>
                <h2 className="text-body-lg font-semibold text-ink">
                  {t(x.titre)}
                </h2>
                <p className="text-label-sm text-on-surface-variant">
                  {t(x.perimetre)}
                </p>
              </div>
              <span className="flex flex-col items-end text-body-sm">
                <span className="tabular">{x.echeance}</span>
                <Pastille ton={x.urgent ? "danger-soft" : "warning"}>
                  {t(x.dans)}
                </Pastille>
              </span>
            </header>
            <Segments
              etapes={CIRCUIT.map((e, i) => ({
                libelle: e,
                etat:
                  i < x.etapesFaites
                    ? "fait"
                    : i === x.etapesFaites
                      ? "en-cours"
                      : "a-venir",
              }))}
            />
            <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm">
                person
              </span>
              {t(x.attendu)}
            </p>
          </article>
        ))
      )}
    </ListeDetail>
  );
}

/* ----------------------------------------------------------- Envois planifiés */

export function EnvoisPlanifies({ envois }: { envois: EnvoiPlanifie[] }) {
  const t = useT();
  const [actifs, setActifs] = useState(
    () => new Set(envois.filter((e) => e.actif).map((e) => e.id)),
  );
  const basculer = (id: string) =>
    setActifs((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="flex flex-col gap-space-md">
      <TableSuivi
        titre="Envois planifiés"
        colonnes={[
          { libelle: "Envoi" },
          { libelle: "Fréquence" },
          { libelle: "Prochain" },
          { libelle: "Destinataires" },
          { libelle: "Format" },
          { libelle: "Actif", droite: true },
        ]}
        vide="Aucun envoi planifié."
        lignes={envois.map((e) => {
          const on = actifs.has(e.id);
          return {
            cle: e.id,
            cellules: [
              <Cellule key="e" titre={e.titre} sous={t(e.modele)} />,
              t(e.frequence),
              <span
                key="p"
                className={cn("tabular", !on && "text-on-surface-variant")}
              >
                {on
                  ? t(e.prochain === "Suspendu" ? "À replanifier" : e.prochain)
                  : t("Suspendu")}
              </span>,
              <span key="d" className="text-label-sm">
                {t(e.destinataires)}
              </span>,
              <span key="f" className="font-mono text-label-sm">
                {t(e.format)}
              </span>,
              <button
                key="a"
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={t("Activer l’envoi {titre}", { titre: t(e.titre) })}
                onClick={() => basculer(e.id)}
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                  on ? "bg-primary-container" : "bg-outline-variant",
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 rounded-full bg-surface-container-lowest transition-transform",
                    on ? "translate-x-4.5" : "translate-x-0.5",
                  )}
                />
              </button>,
            ],
          };
        })}
      />
      <div className="grid gap-space-md md:grid-cols-2">
        <Encadre icone="verified" ton="info">
          {t(
            "Chaque envoi part en PDF scellé : le destinataire peut vérifier son intégrité avec l’empreinte affichée en pied de page.",
          )}
        </Encadre>
        <Encadre icone="pause_circle" ton="neutre">
          {t(
            "Suspendre un envoi demande un motif, conservé dans l’historique ; trois échecs consécutifs le suspendent automatiquement.",
          )}
        </Encadre>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Journal des exports */

export function JournalExports({ lignes }: { lignes: ExportJournal[] }) {
  const t = useT();
  const [filtre, setFiltre] = useState<"tous" | "refuses">("tous");
  const visibles = lignes.filter(
    (l) => filtre === "tous" || l.ton === "danger-soft",
  );
  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center gap-space-sm">
        <PucesFiltre
          label={t("Filtrer le journal")}
          actif={filtre}
          choisir={setFiltre}
          options={[
            { id: "tous", libelle: "Tous les exports", n: lignes.length },
            {
              id: "refuses",
              libelle: "Refusés",
              n: lignes.filter((l) => l.ton === "danger-soft").length,
            },
          ]}
        />
        <span className="ml-auto flex items-center gap-1 text-label-sm text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm">lock</span>
          {t("Journal inaltérable, conservé 10 ans")}
        </span>
      </div>
      <TableSuivi
        colonnes={[
          { libelle: "Date" },
          { libelle: "Par" },
          { libelle: "Objet exporté" },
          { libelle: "Format" },
          { libelle: "Classification" },
          { libelle: "Résultat" },
        ]}
        vide="Aucun export sur la période."
        lignes={visibles.map((l) => ({
          cle: l.id,
          alerte: l.ton === "danger-soft",
          cellules: [
            <span key="q" className="tabular text-on-surface-variant">
              {l.quand}
            </span>,
            t(l.qui),
            <span key="o" className="font-semibold text-ink">
              {t(l.objet)}
            </span>,
            <span key="f" className="text-label-sm">
              {t(l.format)}
            </span>,
            <Pastille
              key="c"
              ton={
                l.classification === "Ultra-sensible"
                  ? "danger-soft"
                  : l.classification === "Confidentiel"
                    ? "warning"
                    : "muted"
              }
            >
              {t(l.classification)}
            </Pastille>,
            <Pastille
              key="r"
              ton={l.ton}
              icone={l.ton === "danger-soft" ? "block" : undefined}
            >
              {t(l.resultat)}
            </Pastille>,
          ],
        }))}
      />
      <Encadre icone="shield" ton="neutre">
        {t(
          "Les données classées « Ultra-sensible » (signalements, enquêtes) ne s’exportent jamais : la tentative est refusée et tracée ici.",
        )}
      </Encadre>
    </div>
  );
}

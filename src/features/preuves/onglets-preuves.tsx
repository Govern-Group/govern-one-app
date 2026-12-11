"use client";

import { useState } from "react";
import {
  CARTE,
  Action,
  Cellule,
  Champs,
  Encadre,
  Lab,
  ListeDetail,
  PanneauDetail,
  Pastille,
  Ref,
  TableSuivi,
} from "@/features/commun/elements-suivi";
import { Recherche } from "@/features/controle-interne/elements-ci";
import { Indicateur, PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type {
  DemandePreuve,
  GedEtConservation,
  KpiPreuves,
  LigneValidite,
} from "@/types/preuves";
import { useT } from "@/i18n/client";

const TONS_KPI = {
  primary: "forest",
  secondary: "success",
  "secondary-alt": "info",
  tertiary: "warning",
} as const;

/** Indicateurs du coffre (démonstration ou API réelle). */
export function IndicateursPreuves({ kpis }: { kpis: KpiPreuves[] }) {
  const t = useT();
  return (
    <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <Indicateur
          key={k.libelle}
          icone={k.icone}
          ton={TONS_KPI[k.ton]}
          valeur={
            <>
              {k.valeur}{" "}
              <span className="text-body-sm font-normal text-on-surface-variant">
                {t(k.unite)}
              </span>
            </>
          }
          libelle={k.libelle}
        />
      ))}
    </div>
  );
}

/* --------------------------------------------------------- Demandes de preuve */

type FiltreDemande = "toutes" | "a-verifier" | "externes" | "en-retard";

export function DemandesPreuve({ demandes }: { demandes: DemandePreuve[] }) {
  const t = useT();
  const [filtre, setFiltre] = useState<FiltreDemande>("toutes");
  const [recherche, setRecherche] = useState("");
  const [choix, setChoix] = useState(
    demandes.find((d) => d.reponse)?.ref ?? demandes[0]?.ref,
  );
  const regle = (d: DemandePreuve, f: FiltreDemande) =>
    f === "toutes" ||
    (f === "a-verifier"
      ? !!d.reponse
      : f === "externes"
        ? d.externe
        : d.ton === "danger-soft");
  const q = recherche.trim().toLowerCase();
  const liste = demandes.filter(
    (d) =>
      regle(d, filtre) &&
      (!q ||
        [d.ref, d.titre, d.destinataire, d.pour].some((x) =>
          x.toLowerCase().includes(q),
        )),
  );
  const courante = demandes.find((d) => d.ref === choix);
  return (
    <ListeDetail detail={courante && <DetailDemande d={courante} />}>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Recherche
          valeur={recherche}
          changer={setRecherche}
          placeholder="Preuve, destinataire, objet…"
        />
        <PucesFiltre
          label={t("Filtrer les demandes")}
          actif={filtre}
          choisir={setFiltre}
          options={(
            [
              ["toutes", "Ouvertes"],
              ["a-verifier", "Reçues à vérifier"],
              ["externes", "Externes"],
              ["en-retard", "En retard"],
            ] as const
          ).map(([id, libelle]) => ({
            id,
            libelle,
            n: demandes.filter((d) => regle(d, id)).length,
          }))}
        />
      </div>
      <TableSuivi
        colonnes={[
          { libelle: "Preuve demandée" },
          { libelle: "Destinataire" },
          { libelle: "Pour" },
          { libelle: "Échéance" },
          { libelle: "Statut" },
        ]}
        vide="Aucune demande ne correspond."
        onLigne={setChoix}
        lignes={liste.map((d) => ({
          cle: d.ref,
          selectionnee: d.ref === choix,
          cellules: [
            <Cellule
              key="p"
              reference={d.ref}
              titre={d.titre}
              sous={t("Envoyée le {date}", { date: d.envoyeeLe })}
            />,
            <span key="d" className="flex flex-col gap-1">
              <Pastille ton={d.externe ? "info" : "muted"}>
                {d.externe ? "Externe" : "Interne"}
              </Pastille>
              {d.destinataire}
            </span>,
            <span key="o" className="font-mono text-label-sm">
              {d.pour}
            </span>,
            <span
              key="e"
              className={cn(
                "tabular",
                d.ton === "danger-soft" && "font-semibold text-danger",
              )}
            >
              {d.echeance}
            </span>,
            <Pastille key="s" ton={d.ton}>
              {t(d.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

function DetailDemande({ d }: { d: DemandePreuve }) {
  const t = useT();
  return (
    <PanneauDetail label="Détail de la demande">
      <div className="flex flex-col gap-space-xs">
        <span className="flex flex-wrap gap-space-xs">
          <Ref>{d.ref}</Ref>
          <Pastille ton={d.externe ? "info" : "muted"}>
            {d.externe ? "Externe" : "Interne"}
          </Pastille>
          <Pastille ton={d.ton}>{t(d.statut)}</Pastille>
        </span>
        <h2 className="text-headline-sm font-semibold text-ink">
          {t(d.titre)}
        </h2>
      </div>
      <Champs
        elements={[
          { libelle: "Destinataire", valeur: d.destinataire },
          {
            libelle: "Pour",
            valeur: <span className="font-mono">{d.pour}</span>,
          },
          {
            libelle: "Échéance",
            valeur: <span className="tabular">{d.echeance}</span>,
          },
          {
            libelle: d.reponse ? "Reçue le" : "Envoyée le",
            valeur: (
              <span className="tabular">
                {d.reponse?.recueLe ?? d.envoyeeLe}
              </span>
            ),
          },
        ]}
      />
      {d.reponse ? (
        <>
          <div className="flex flex-col gap-space-sm">
            <Lab>Pièce reçue</Lab>
            <div className="flex items-center gap-space-sm rounded-xl border border-line p-space-sm">
              <span className="material-symbols-outlined text-icon-xl text-danger">
                picture_as_pdf
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-sm font-semibold text-ink">
                  {d.reponse.fichier}
                </span>
                <span className="flex items-center gap-1 text-label-sm text-success">
                  <span className="material-symbols-outlined text-icon-xs">
                    verified_user
                  </span>
                  {t(d.reponse.controles)}
                </span>
              </span>
            </div>
            <p className="rounded-xl bg-surface-container-low p-space-sm text-body-sm text-on-surface italic">
              « {t(d.reponse.message)} »
            </p>
            <p className="flex items-center gap-1 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm">
                link
              </span>
              {t(d.externe ? "Lien sécurisé : {lien}" : "{lien}", {
                lien: t(d.reponse.lien),
              })}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-space-sm">
            <Action
              icone="replay"
              toast="Nouvelle demande envoyée"
              detail="Le destinataire reçoit un nouveau lien avec votre commentaire."
              ton="info"
            >
              Redemander
            </Action>
            <Action
              variante="principal"
              icone="check"
              toast="Preuve acceptée"
              detail="La pièce est classée dans le coffre et liée à son objet."
            >
              Accepter et classer
            </Action>
          </div>
        </>
      ) : (
        <>
          <Encadre
            icone="hourglass_empty"
            ton={d.ton === "danger-soft" ? "danger" : "neutre"}
          >
            {t(
              d.ton === "danger-soft"
                ? "Échéance dépassée : une relance automatique part chaque matin."
                : "En attente de la réponse du destinataire.",
            )}
          </Encadre>
          <Action
            icone="notifications_active"
            toast="Relance envoyée"
            detail="Le destinataire reçoit un rappel avec le lien de dépôt."
            ton="info"
          >
            Relancer maintenant
          </Action>
        </>
      )}
    </PanneauDetail>
  );
}

/* ------------------------------------------------------------------ Documents */

export function DocumentsGed({ donnees }: { donnees: GedEtConservation }) {
  const t = useT();
  const [dossier, setDossier] = useState("tous");
  const [verrous, setVerrous] = useState(false);
  const [choix, setChoix] = useState(donnees.documents[0]?.id);
  const liste = donnees.documents.filter(
    (d) =>
      (dossier === "tous" || d.dossier === dossier) &&
      (!verrous || d.verrouPar),
  );
  const doc = donnees.documents.find((d) => d.id === choix);
  return (
    <ListeDetail
      detail={
        doc && (
          <PanneauDetail label="Détail du document">
            <div className="flex flex-col gap-space-xs">
              <span className="flex flex-wrap gap-space-xs">
                <Ref>{doc.version}</Ref>
                <Pastille ton={doc.ton}>{t(doc.statut)}</Pastille>
              </span>
              <h2 className="text-headline-sm font-semibold text-ink">
                {t(doc.titre)}
              </h2>
              <p className="text-label-sm text-on-surface-variant">
                {t(doc.dossier)} · {doc.proprietaire}
              </p>
            </div>
            {doc.verrouPar && (
              <Encadre icone="lock" ton="warning">
                {t(
                  "En cours d’édition par {qui}. Les autres personnes lisent la dernière version publiée.",
                  { qui: t(doc.verrouPar) },
                )}
              </Encadre>
            )}
            <div className="flex flex-col gap-space-sm">
              <Lab>Versions</Lab>
              <ol className="flex flex-col gap-space-sm">
                {doc.versions.map((v, i) => (
                  <li
                    key={v.version}
                    className="flex gap-space-sm text-body-sm"
                  >
                    <span
                      className={cn(
                        "mt-0.5 h-fit rounded px-1.5 py-0.5 font-mono text-tiny font-semibold",
                        i === 0
                          ? "bg-primary-container text-on-primary"
                          : "bg-surface-container-high text-on-surface-variant",
                      )}
                    >
                      {v.version}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-on-surface">{t(v.note)}</span>
                      <span className="text-label-sm text-on-surface-variant">
                        <span className="tabular">{v.date}</span> · {v.auteur}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="text-label-sm text-on-surface-variant">
                {t(
                  "Chaque version publiée est figée et horodatée ; elle ne peut plus être modifiée.",
                )}
              </p>
            </div>
            <div className="flex flex-col gap-space-sm">
              <Lab>Droits d’accès</Lab>
              <ul className="divide-y divide-surface-container text-body-sm">
                {doc.acces.map((a) => (
                  <li
                    key={a.qui}
                    className="flex justify-between gap-space-sm py-1.5"
                  >
                    <span className="text-on-surface">{t(a.qui)}</span>
                    <span className="text-on-surface-variant">
                      {t(a.droit)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-space-sm">
              <Action
                icone="history"
                toast="Comparaison des versions"
                detail="Les différences entre les deux dernières versions s’affichent côte à côte."
                ton="info"
              >
                Comparer
              </Action>
              <Action
                variante="principal"
                icone="edit_document"
                toast={
                  doc.verrouPar ? "Document verrouillé" : "Édition ouverte"
                }
                detail={
                  doc.verrouPar
                    ? "Vous serez prévenu dès la fin de l’édition en cours."
                    : "Le document est verrouillé à votre nom pendant l’édition."
                }
                ton={doc.verrouPar ? "warning" : "success"}
              >
                Modifier
              </Action>
            </div>
          </PanneauDetail>
        )
      }
    >
      <div className="flex flex-wrap items-center gap-space-sm">
        <PucesFiltre
          label={t("Dossiers")}
          actif={dossier}
          choisir={setDossier}
          options={[
            { id: "tous", libelle: "Tous", n: donnees.documents.length },
            ...donnees.dossiersGed.map((d) => ({
              id: d.libelle,
              libelle: d.libelle,
              n: d.nombre,
            })),
          ]}
        />
        <button
          type="button"
          aria-pressed={verrous}
          onClick={() => setVerrous(!verrous)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-md text-label-sm font-medium transition-colors",
            verrous
              ? "border-primary-container bg-primary-container text-on-primary"
              : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
          )}
        >
          <span className="material-symbols-outlined text-icon-sm">lock</span>
          {t("Verrouillés")}
        </button>
      </div>
      <TableSuivi
        colonnes={[
          { libelle: "Document" },
          { libelle: "Version", largeur: "90px" },
          { libelle: "Propriétaire" },
          { libelle: "Modifié" },
          { libelle: "Statut" },
        ]}
        vide="Aucun document dans ce dossier."
        onLigne={setChoix}
        lignes={liste.map((d) => ({
          cle: d.id,
          selectionnee: d.id === choix,
          cellules: [
            <span key="d" className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-icon-lg text-forest">
                {d.icone}
              </span>
              <Cellule titre={d.titre} sous={t(d.dossier)} />
              {d.verrouPar && (
                <span
                  className="material-symbols-outlined text-icon-sm text-warning"
                  title={t("Verrouillé")}
                >
                  lock
                </span>
              )}
            </span>,
            <span key="v" className="font-mono text-label-sm">
              {d.version}
            </span>,
            d.proprietaire,
            <span key="m" className="tabular text-on-surface-variant">
              {t(d.modifieLe)}
            </span>,
            <Pastille key="s" ton={d.ton}>
              {t(d.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* ------------------------------------------------------------------- Validité */

export function ValiditePreuves({
  lignes,
  vide = "Aucune pièce n’arrive à échéance.",
}: {
  lignes: LigneValidite[];
  vide?: string;
}) {
  const t = useT();
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Effets de l’expiration">
          <Lab>Que se passe-t-il à l’échéance ?</Lab>
          <ol className="flex flex-col gap-space-md text-body-sm text-on-surface">
            {[
              [
                "notifications",
                "30 jours avant",
                "Le responsable de la pièce reçoit une demande de renouvellement.",
              ],
              [
                "warning",
                "À l’échéance",
                "La pièce passe « expirée » : elle ne justifie plus les contrôles et obligations liés.",
              ],
              [
                "trending_down",
                "Effet sur la conformité",
                "Les contrôles concernés repassent « à justifier » et le taux de conformité baisse.",
              ],
            ].map(([i, titre, texte]) => (
              <li key={titre} className="flex gap-space-sm">
                <span className="material-symbols-outlined text-icon-lg text-forest">
                  {i}
                </span>
                <span>
                  <span className="block font-semibold text-ink">
                    {t(titre)}
                  </span>
                  <span className="text-on-surface-variant">{t(texte)}</span>
                </span>
              </li>
            ))}
          </ol>
          <Action
            variante="principal"
            icone="forward_to_inbox"
            toast="Demandes envoyées"
            detail="Une demande de renouvellement part vers chaque responsable."
            ton="info"
          >
            Demander les renouvellements
          </Action>
        </PanneauDetail>
      }
    >
      <TableSuivi
        titre="Pièces qui expirent sous 30 jours"
        colonnes={[
          { libelle: "Pièce" },
          { libelle: "Justifie" },
          { libelle: "Expire le" },
          { libelle: "Responsable" },
          { libelle: "Renouvellement" },
        ]}
        vide={vide}
        lignes={lignes.map((l) => ({
          cle: l.id,
          alerte: l.urgent,
          cellules: [
            <Cellule key="p" titre={l.titre} sous={t(l.type)} />,
            <span key="o" className="font-mono text-label-sm">
              {t(l.objet)}
            </span>,
            <span key="e" className="flex flex-col">
              <span className="tabular">{l.echeance}</span>
              <span
                className={cn(
                  "text-label-sm",
                  l.urgent
                    ? "font-semibold text-danger"
                    : "text-on-surface-variant",
                )}
              >
                {t(l.dans)}
              </span>
            </span>,
            l.responsable,
            <Pastille key="s" ton={l.ton}>
              {t(l.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* --------------------------------------------------------------- Conservation */

export function ConservationGels({ donnees }: { donnees: GedEtConservation }) {
  const t = useT();
  return (
    <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_380px]">
      <TableSuivi
        titre="Durées de conservation"
        colonnes={[
          { libelle: "Catégorie" },
          { libelle: "Durée" },
          { libelle: "Base légale" },
          { libelle: "Pièces", droite: true },
          { libelle: "Statut" },
        ]}
        vide="Aucune règle de conservation."
        lignes={donnees.retention.map((r) => ({
          cle: r.categorie,
          cellules: [
            <span key="c" className="font-semibold text-ink">
              {t(r.categorie)}
            </span>,
            <span key="d" className="font-semibold">
              {t(r.duree)}
            </span>,
            <span key="b" className="text-on-surface-variant">
              {t(r.base)}
            </span>,
            <span key="n" className="tabular">
              {t(r.volume)}
            </span>,
            <Pastille key="s" ton={r.ton}>
              {t(r.statut)}
            </Pastille>,
          ],
        }))}
      />
      <div className="flex flex-col gap-space-md">
        <section className={cn(CARTE, "flex flex-col gap-space-md p-space-lg")}>
          <div className="flex items-center justify-between">
            <Lab>Gels actifs</Lab>
            <Pastille ton="info" icone="ac_unit">
              {String(donnees.gels.reduce((s, g) => s + g.objets, 0))}
            </Pastille>
          </div>
          <ul className="flex flex-col divide-y divide-surface-container">
            {donnees.gels.map((g) => (
              <li
                key={g.ref}
                className="flex flex-col gap-1 py-space-sm first:pt-0"
              >
                <span className="flex items-center gap-space-xs">
                  <Ref>{g.ref}</Ref>
                  <span className="text-label-sm text-on-surface-variant">
                    {t("{n} objets", { n: g.objets })}
                  </span>
                </span>
                <span className="text-body-sm font-semibold text-ink">
                  {t(g.motif)}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {t("Posé le {date} par {qui}", {
                    date: g.poseLe,
                    qui: g.posePar,
                  })}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-label-sm text-on-surface-variant">
            {t(
              "Un objet gelé, et les preuves qui lui sont liées, ne peut pas être purgé. La levée demande une seconde personne.",
            )}
          </p>
        </section>
        <section
          className={cn(
            CARTE,
            "flex flex-col gap-space-sm border-warning/30 p-space-lg",
          )}
        >
          <Lab>Purge à valider</Lab>
          <p className="text-body-sm text-on-surface">
            <span className="font-mono font-semibold">{donnees.purge.lot}</span>{" "}
            · {t("{n} pièces", { n: donnees.purge.pieces })}
          </p>
          <p className="text-label-sm text-on-surface-variant">
            {t("{categorie}, durée échue le {date}.", {
              categorie: t(donnees.purge.categorie),
              date: donnees.purge.echue,
            })}
          </p>
          <Encadre icone="workspace_premium" ton="neutre">
            {t(
              "La purge produit un certificat de destruction signé, conservé sans limite de durée.",
            )}
          </Encadre>
          <Action
            variante="principal"
            icone="delete_sweep"
            toast="Purge validée"
            detail="Les pièces seront détruites cette nuit ; le certificat sera disponible demain."
            ton="warning"
          >
            Valider la purge
          </Action>
        </section>
      </div>
    </div>
  );
}

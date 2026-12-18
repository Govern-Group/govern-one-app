"use client";

import { useMemo, useState } from "react";
import { MenuActions, useToast, type ElementMenu } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AnnuaireUtilisateurs, CompteUtilisateur, MethodeMfa, StatutCompte } from "@/types/administration";
import { ProfilUtilisateur, type Onglet } from "./profil-utilisateur";
import { OperationCompte, ReactiverCompte, ReactiverComptes, SuspendreComptes, useDateSuspension } from "./compte-api";
import { useT } from "@/i18n/client";

const FILTRE_FILIALES = [
  { valeur: "", libelle: "Toutes les filiales (4)" },
  { valeur: "holding", libelle: "Groupe Atlantique (Holding)" },
  { valeur: "senegal", libelle: "Filiale Sénégal (BCEAO)" },
  { valeur: "cote-ivoire", libelle: "Filiale Côte d'Ivoire" },
  { valeur: "cameroun", libelle: "Filiale Cameroun (COBAC)" },
];
const FILTRE_ROLES = [
  { valeur: "", libelle: "Tous les rôles" },
  { valeur: "rcci", libelle: "Directeur RCCI / Conformité" },
  { valeur: "controle-interne", libelle: "Contrôle Interne" },
  { valeur: "risques", libelle: "Gestionnaire Risques" },
  { valeur: "auditeur", libelle: "Auditeur Externe / Prudentiel" },
];
const FILTRE_MFA: { valeur: string; libelle: string; methodes?: MethodeMfa[] }[] = [
  { valeur: "", libelle: "MFA Obligatoire" },
  { valeur: "fido2", libelle: "MFA FIDO2 Strict", methodes: ["fido2", "passkey"] },
  { valeur: "exceptions", libelle: "Exceptions tolérées", methodes: ["sms", "desactive"] },
];

const AVATAR: Record<CompteUtilisateur["avatar"], string> = {
  primaire: "bg-primary-container text-on-primary",
  neutre: "bg-surface-container-high text-on-surface",
  externe: "bg-secondary-fixed text-on-secondary-fixed",
  inactif: "bg-surface-container-high text-on-surface-variant",
};
const MFA: Record<MethodeMfa, { icone: string; classes: string }> = {
  fido2: { icone: "key", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  totp: { icone: "lock", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  passkey: { icone: "passkey", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  sms: { icone: "sms", classes: "bg-surface-container-highest text-on-surface-variant" },
  desactive: { icone: "phonelink_erase", classes: "bg-surface-container-high text-on-surface-variant" },
};
const STATUT: Record<StatutCompte, string> = {
  actif: "bg-secondary-container text-on-secondary-container",
  invite: "bg-primary-fixed text-on-primary-fixed-variant",
  suspendu: "bg-error-container text-on-error-container",
};

const CHAMP = "h-input rounded bg-surface-container-low text-body-sm text-on-surface shadow-xs focus:outline-hidden";
const BOUTON_GROUPE = "flex items-center gap-1.5 rounded bg-surface-container-lowest px-2.5 py-1 font-label-md text-label-sm shadow-xs transition-colors";
const CASE = "h-4 w-4 cursor-pointer rounded accent-primary-container";

/** Barre d'outils, tableau des comptes et volet d'habilitations de l'utilisateur sélectionné. */
export function AnnuaireUtilisateursVue({ annuaire }: { annuaire: AnnuaireUtilisateurs }) {
  const t = useT();
  const toast = useToast();
  const { comptes, totalMembres, referentiels } = annuaire;
  // Mode API : filtres construits sur les entités et rôles réels (affectations), sans filtre MFA (non exposé par l’API).
  const filtresFiliales = referentiels
    ? [
        { valeur: "", libelle: t("Toutes les entités ({length})", { length: referentiels.entites.length }) },
        ...referentiels.entites.map((e) => ({ valeur: e.id, libelle: e.racine ? `${e.libelle} (organisation)` : e.libelle })),
      ]
    : FILTRE_FILIALES;
  const filtresRoles = referentiels ? [{ valeur: "", libelle: t("Tous les rôles") }, ...referentiels.roles.map((r) => ({ valeur: r.id, libelle: r.libelle }))] : FILTRE_ROLES;
  const [recherche, setRecherche] = useState("");
  const [filiale, setFiliale] = useState("");
  const [role, setRole] = useState("");
  const [mfa, setMfa] = useState("");
  const [selection, setSelection] = useState<Set<string>>(() => new Set());
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [ongletFiche, setOngletFiche] = useState<Onglet>("acces");
  const [vue, setVue] = useState<"actifs" | "suspendus">("actifs");
  const [aSuspendre, setASuspendre] = useState<CompteUtilisateur[]>([]);
  const [sessionsDe, setSessionsDe] = useState<CompteUtilisateur | null>(null);
  const nbSuspendus = comptes.filter((c) => c.statut.code === "suspendu").length;
  const ouvrirFiche = (id: string, onglet: Onglet = "acces") => {
    setOngletFiche(onglet);
    setOuvert(id);
  };

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    const methodes = FILTRE_MFA.find((f) => f.valeur === mfa)?.methodes;
    return comptes.filter(
      (c) =>
        (c.statut.code === "suspendu") === (vue === "suspendus") &&
        (!terme || `${c.prenom} ${c.nom} ${c.email} ${c.matricule}`.toLowerCase().includes(terme)) &&
        (!filiale ||
          (c.api
            ? // Affectation sur toute l’organisation, sur l’entité, ou héritée d’un ancêtre : approximation par l’entité ou l’organisation entière.
              c.api.entityIds.some((id) => id === null || id === filiale)
            : c.perimetres.includes(filiale as CompteUtilisateur["perimetres"][number]))) &&
        (!role || (c.api ? c.api.roleIds.includes(role) : c.famille === role)) &&
        (!methodes || methodes.includes(c.mfa.methode)),
    );
  }, [comptes, recherche, filiale, role, mfa, vue]);

  const filtre = vue === "actifs" && visibles.length !== totalMembres;
  const compteOuvert = comptes.find((c) => c.id === ouvert) ?? null;

  const basculer = (id: string) =>
    setSelection((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toutBasculer = () => setSelection((s) => (s.size > 0 ? new Set() : new Set(visibles.map((c) => c.id))));

  const actionGroupee = (titre: string) => {
    if (selection.size === 0) {
      toast({ title: t("Aucun utilisateur sélectionné"), description: t("Cochez au moins un compte dans le tableau."), tone: "warning" });
      return;
    }
    const noms = comptes.filter((c) => selection.has(c.id)).map((c) => `${c.prenom} ${c.nom}`);
    toast({ title: titre, description: noms.join(", ") });
  };

  /** Menu ⋯ d’une ligne : fiche, puis actions sur le compte (mode API, jamais sur son propre compte). */
  const menuLigne = (c: CompteUtilisateur): ElementMenu[] => {
    const autre = c.api && !c.api.moi;
    return [
      { libelle: t("Ouvrir la fiche"), icone: "person", onSelect: () => ouvrirFiche(c.id) },
      ...(autre ? [{ libelle: t("Fermer toutes les sessions"), icone: "logout", onSelect: () => setSessionsDe(c) }, "separateur" as const] : []),
      ...(autre ? [{ libelle: t("Suspendre…"), icone: "pause_circle", danger: true, onSelect: () => setASuspendre([c]) }] : []),
      ...(autre ? [{ libelle: t("Retirer de l’organisation…"), icone: "person_remove", danger: true, onSelect: () => ouvrirFiche(c.id, "securite") }] : []),
    ];
  };

  return (
    <>
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-md shadow-hairline">
          <div className="flex flex-col items-center justify-between gap-space-sm md:flex-row">
            <div className="flex w-full flex-col items-center gap-space-sm md:w-auto md:flex-row">
              <div role="tablist" aria-label={t("Statut des comptes")} className="flex shrink-0 gap-1 rounded-full bg-surface-container-low p-0.5">
                {(
                  [
                    { id: "actifs", libelle: t("Actifs"), n: totalMembres },
                    { id: "suspendus", libelle: t("Suspendus"), n: nbSuspendus },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="tab"
                    aria-selected={vue === o.id}
                    onClick={() => {
                      setVue(o.id);
                      setSelection(new Set());
                    }}
                    className={cn(
                      "flex h-8 items-center gap-1.5 rounded-full px-space-md text-body-sm transition-colors",
                      vue === o.id ? "bg-surface-container-lowest font-semibold text-primary shadow-xs" : "font-medium text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    {o.libelle}
                    {o.id === "suspendus" ? (
                      o.n > 0 && <span className="min-w-4.5 rounded-full bg-error-container px-1 text-tiny font-bold text-on-error-container tabular">{o.n}</span>
                    ) : (
                      <span className="font-medium text-outline tabular">{o.n}</span>
                    )}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-80">
                <span className="material-symbols-outlined absolute top-2.5 left-space-md text-icon-md text-on-surface-variant">search</span>
                <input
                  type="text"
                  aria-label={t("Rechercher un utilisateur")}
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  className={cn(CHAMP, "w-full pr-3 pl-9 placeholder:text-on-surface-variant focus:bg-surface-container-lowest")}
                  placeholder={t("Rechercher par nom, e-mail, matricule...")}
                />
              </div>
            </div>
            <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 md:w-auto md:pb-0">
              {[
                { label: referentiels ? t("Entité") : t("Filiale"), valeur: filiale, set: setFiliale, options: filtresFiliales },
                { label: t("Rôle"), valeur: role, set: setRole, options: filtresRoles },
                ...(referentiels ? [] : [{ label: t("Conformité MFA"), valeur: mfa, set: setMfa, options: FILTRE_MFA }]),
              ].map((f) => (
                <select key={f.label} aria-label={t(f.label)} value={f.valeur} onChange={(e) => f.set(e.target.value)} className={cn(CHAMP, "cursor-pointer px-3 font-label-md")}>
                  {f.options.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {t(o.libelle)}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          </div>
          {selection.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg bg-primary-container p-2 text-on-primary">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelection(new Set())}
                  aria-label={t("Vider la sélection")}
                  className="flex h-7 w-7 items-center justify-center rounded text-on-primary hover:bg-on-primary/10"
                >
                  <span className="material-symbols-outlined text-icon-md">close</span>
                </button>
                <span className="text-body-sm font-semibold">
                  {selection.size > 1 ? t("{size} sélectionnés", { size: selection.size }) : t("{size} sélectionné", { size: selection.size })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => actionGroupee("Réassignation d'entité demandée")} className={cn(BOUTON_GROUPE, "text-on-surface hover:bg-surface-container")}>
                  <span className="material-symbols-outlined text-icon-sm">account_tree</span>
                  <span>{t("Réassigner entité")}</span>
                </button>
                <button type="button" onClick={() => actionGroupee("Réinitialisation MFA forcée")} className={cn(BOUTON_GROUPE, "text-on-surface hover:bg-surface-container")}>
                  <span className="material-symbols-outlined text-icon-sm">lock_reset</span>
                  <span>{t("Forcer réinitialisation MFA")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Mode API : une boîte, un motif commun, un appel par personne (ni soi-même, ni un compte déjà suspendu).
                    const cibles = comptes.filter((c) => selection.has(c.id) && c.api && !c.api.moi && c.statut.code !== "suspendu");
                    if (!referentiels) actionGroupee("Comptes suspendus");
                    else if (cibles.length) setASuspendre(cibles);
                    else toast({ title: t("Aucun compte à suspendre"), description: t("Votre propre compte et les comptes déjà suspendus ne peuvent pas l’être."), tone: "warning" });
                  }}
                  className={cn(BOUTON_GROUPE, "text-error hover:bg-error-container")}
                >
                  <span className="material-symbols-outlined text-icon-sm">pause_circle</span>
                  <span>{t("Suspendre")}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline">
          {vue === "suspendus" ? (
            <TableauSuspendus comptes={visibles} onOuvrir={(id) => ouvrirFiche(id)} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-body-sm text-body-sm">
                <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase select-none">
                  <tr>
                    <th className="w-8 px-3 py-3" scope="col">
                      <input type="checkbox" aria-label={t("Tout sélectionner")} checked={selection.size > 0} onChange={toutBasculer} className={CASE} />
                    </th>
                    <th className="px-3 py-3" scope="col">
                      {t("Nom & Matricule")}
                    </th>
                    <th className="px-3 py-3" scope="col">
                      {t("Rôle Principal")}
                    </th>
                    <th className="px-3 py-3" scope="col">
                      {t("Entités Assignées")}
                    </th>
                    <th className="px-3 py-3" scope="col">
                      {t("Conformité MFA")}
                    </th>
                    <th className="px-3 py-3 text-right" scope="col">
                      {t("Dernière Connexion")}
                    </th>
                    <th className="px-3 py-3" scope="col">
                      {t("Statut")}
                    </th>
                    <th className="px-3 py-3 text-center" scope="col">
                      {t("Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-on-surface">
                  {visibles.map((c) => {
                    const actif = c.id === ouvert;
                    const suspendu = c.statut.code === "suspendu";
                    const chip = cn("rounded px-2 py-0.5 text-mini font-semibold bg-surface-container-high", suspendu ? "text-on-surface-variant" : "text-on-surface");
                    return (
                      <tr
                        key={c.id}
                        onClick={() => ouvrirFiche(c.id)}
                        className={cn(
                          "cursor-pointer transition-colors",
                          actif ? "bg-secondary-container/20 hover:bg-secondary-container/30" : "hover:bg-surface-container-low",
                          suspendu && "opacity-80",
                        )}
                      >
                        <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={t("Sélectionner {prenom} {nom}", { prenom: c.prenom, nom: c.nom })}
                            checked={selection.has(c.id)}
                            onChange={() => basculer(c.id)}
                            className={CASE}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-mini font-bold", AVATAR[c.avatar])}>{c.initiales}</div>
                            <div>
                              <div className={cn("font-label-md text-label-md font-semibold", actif ? "flex items-center gap-1 text-primary" : "text-on-surface")}>
                                {c.prenom} {c.nom}
                                {c.eidas && (
                                  <span className="material-symbols-outlined text-icon-xs text-primary" title={t("Accréditation eIDAS active")}>
                                    verified
                                  </span>
                                )}
                              </div>
                              <div className="font-caption text-caption text-on-surface-variant">
                                {c.email} • <span className="font-mono">{c.matricule}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={cn("px-3 py-3 font-medium", suspendu ? "text-on-surface-variant" : "text-on-surface")}>{c.rolePrincipal}</td>
                        <td className="px-3 py-3">
                          {c.entites.length > 1 || c.entitesSupplementaires ? (
                            <div className="flex flex-wrap gap-1">
                              {c.entites.map((e) => (
                                <span key={e} className={chip}>
                                  {e}
                                </span>
                              ))}
                              {c.entitesSupplementaires && (
                                <span className="rounded bg-surface-container-low px-1.5 py-0.5 text-tiny font-medium text-on-surface-variant">{c.entitesSupplementaires}</span>
                              )}
                            </div>
                          ) : (
                            <span className={chip}>{c.entites[0]}</span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold", MFA[c.mfa.methode].classes)}>
                            <span className="material-symbols-outlined text-icon-xs">{MFA[c.mfa.methode].icone}</span>
                            <span>{t(c.mfa.libelle)}</span>
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-small text-on-surface-variant">
                          {t(c.derniereConnexion.libelle)}
                          {c.derniereConnexion.precision && <span className="text-tiny opacity-75"> {c.derniereConnexion.precision}</span>}
                        </td>
                        <td className="px-3 py-3">
                          <span className={cn("rounded px-2 py-0.5 text-mini font-semibold", STATUT[c.statut.code])}>{t(c.statut.libelle)}</span>
                        </td>
                        <td className="px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <MenuActions
                            label={t("Options pour {prenom} {nom}", { prenom: c.prenom, nom: c.nom })}
                            className="mx-auto h-7 w-7"
                            elements={menuLigne(c)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                  {visibles.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-3 py-space-xl text-center text-on-surface-variant">
                        {t("Aucun utilisateur ne correspond aux filtres sélectionnés.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-line px-space-md py-3 text-caption text-on-surface-variant">
            <span className="tabular">
              {vue === "suspendus"
                ? t("{n} compte(s) suspendu(s)", { n: visibles.length })
                : filtre
                  ? t("{n} sur {total} utilisateurs", { n: visibles.length, total: totalMembres })
                  : t("{total} utilisateurs", { total: totalMembres })}
            </span>
          </div>
        </div>
      </div>

      {compteOuvert && (
        <ProfilUtilisateur key={compteOuvert.id} compte={compteOuvert} referentiels={annuaire.referentiels} ongletInitial={ongletFiche} onFermer={() => setOuvert(null)} />
      )}
      {aSuspendre.length > 0 && (
        <SuspendreComptes
          key={aSuspendre.map((c) => c.id).join(",")}
          comptes={aSuspendre}
          declencheur={() => null}
          controle={{ ouvert: true, changer: (o) => !o && setASuspendre([]) }}
          apres={() => setSelection(new Set())}
        />
      )}
      {sessionsDe && (
        <OperationCompte
          key={sessionsDe.id}
          compte={sessionsDe}
          cle="sessions"
          libelle={t("Fermer toutes les sessions")}
          description={t("Compte compromis ou départ : toutes les sessions de {nom} sont refusées immédiatement. Action journalisée.", { nom: `${sessionsDe.prenom} ${sessionsDe.nom}`.trim() })}
          declencheur={() => null}
          controle={{ ouvert: true, changer: (o) => !o && setSessionsDe(null) }}
        />
      )}
    </>
  );
}

/** Onglet « Suspendus » : depuis quand, motif (administrateurs) et réactivation. */
function TableauSuspendus({ comptes, onOuvrir }: { comptes: CompteUtilisateur[]; onOuvrir: (id: string) => void }) {
  const t = useT();
  const date = useDateSuspension();
  const reactivables = comptes.filter((c) => c.api);
  return (
    <div className="flex flex-col">
      {reactivables.length > 1 && (
        <div className="flex items-center justify-between gap-space-md border-b border-line px-space-md py-space-sm">
          <span className="text-body-sm text-on-surface-variant">{t("Accès gelés à cette organisation, réversibles à tout moment.")}</span>
          <ReactiverComptes
            comptes={reactivables}
            declencheur={(ouvrir) => (
              <button
                type="button"
                onClick={ouvrir}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-sm">play_circle</span>
                {t("Tout réactiver ({n})", { n: reactivables.length })}
              </button>
            )}
          />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left font-body-sm text-body-sm">
          <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase select-none">
            <tr>
              <th className="px-3 py-3" scope="col">
                {t("Nom")}
              </th>
              <th className="px-3 py-3" scope="col">
                {t("Rôle conservé")}
              </th>
              <th className="px-3 py-3" scope="col">
                {t("Suspendu le")}
              </th>
              <th className="px-3 py-3" scope="col">
                {t("Motif (administrateurs)")}
              </th>
              <th className="px-3 py-3 text-right" scope="col">
                {t("Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-on-surface-variant">
            {comptes.map((c) => (
              <tr key={c.id} onClick={() => onOuvrir(c.id)} className="cursor-pointer transition-colors hover:bg-surface-container-low">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-mini font-bold", AVATAR.inactif)}>{c.initiales}</div>
                    <div>
                      <div className="font-label-md text-label-md font-semibold">
                        {c.prenom} {c.nom}
                      </div>
                      <div className="font-caption text-caption">{c.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">{t(c.rolePrincipal)}</td>
                <td className="px-3 py-3 text-on-surface tabular">{date(c.api?.suspension?.depuis)}</td>
                <td className={cn("px-3 py-3", !c.api?.suspension?.motif && "italic")}>{c.api?.suspension?.motif ?? t("Aucun motif saisi")}</td>
                <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  {c.api && (
                    <ReactiverCompte
                      compte={c}
                      declencheur={(ouvrir) => (
                        <button
                          type="button"
                          onClick={ouvrir}
                          className="h-8 rounded-lg border border-primary-container bg-surface-container-lowest px-space-md text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/40"
                        >
                          {t("Réactiver")}
                        </button>
                      )}
                    />
                  )}
                </td>
              </tr>
            ))}
            {comptes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-space-xl text-center">
                  {t("Aucun compte suspendu.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {comptes.length > 0 && (
        <p className="flex items-start gap-space-sm border-t border-line px-space-md py-3 text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-primary-container">info</span>
          {t("Réactiver rend l’accès avec les affectations d’avant la suspension. La personne est prévenue par courriel. Si le quota d’utilisateurs de votre Édition est atteint, la réactivation est refusée.")}
        </p>
      )}
    </div>
  );
}

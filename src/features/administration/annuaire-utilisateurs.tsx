"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AnnuaireUtilisateurs, CompteUtilisateur, MethodeMfa, StatutCompte } from "@/types/administration";
import { ProfilUtilisateur } from "./profil-utilisateur";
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

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    const methodes = FILTRE_MFA.find((f) => f.valeur === mfa)?.methodes;
    return comptes.filter(
      (c) =>
        (!terme || `${c.prenom} ${c.nom} ${c.email} ${c.matricule}`.toLowerCase().includes(terme)) &&
        (!filiale ||
          (c.api
            ? // Affectation sur toute l’organisation, sur l’entité, ou héritée d’un ancêtre : approximation par l’entité ou l’organisation entière.
              c.api.entityIds.some((id) => id === null || id === filiale)
            : c.perimetres.includes(filiale as CompteUtilisateur["perimetres"][number]))) &&
        (!role || (c.api ? c.api.roleIds.includes(role) : c.famille === role)) &&
        (!methodes || methodes.includes(c.mfa.methode)),
    );
  }, [comptes, recherche, filiale, role, mfa]);

  const filtre = visibles.length !== comptes.length;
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

  return (
    <>
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-md shadow-hairline">
          <div className="flex flex-col items-center justify-between gap-space-sm md:flex-row">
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
                  {t("{size} sélectionné", { size: selection.size })}
                  {selection.size > 1 ? "s" : ""})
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
                <button type="button" onClick={() => actionGroupee("Comptes suspendus")} className={cn(BOUTON_GROUPE, "text-error hover:bg-error-container")}>
                  <span className="material-symbols-outlined text-icon-sm">block</span>
                  <span>{t("Suspendre")}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline">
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
                      onClick={() => setOuvert(c.id)}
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
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          title={t("Options")}
                          aria-label={t("Options pour {prenom} {nom}", { prenom: c.prenom, nom: c.nom })}
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container"
                        >
                          <span className="material-symbols-outlined text-icon-md">more_vert</span>
                        </button>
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
          <div className="border-t border-line px-space-md py-3 text-caption text-on-surface-variant">
            <span className="tabular">{filtre ? t("{n} sur {total} utilisateurs", { n: visibles.length, total: totalMembres }) : t("{total} utilisateurs", { total: totalMembres })}</span>
          </div>
        </div>
      </div>

      {compteOuvert && <ProfilUtilisateur key={compteOuvert.id} compte={compteOuvert} referentiels={annuaire.referentiels} onFermer={() => setOuvert(null)} />}
    </>
  );
}

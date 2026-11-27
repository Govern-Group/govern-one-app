"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AnnuaireUtilisateurs, CompteUtilisateur, MethodeMfa, StatutCompte } from "@/types/administration";
import { ProfilUtilisateur } from "./profil-utilisateur";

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
  const toast = useToast();
  const { comptes, totalMembres, pagination, referentiels } = annuaire;
  // Mode API : filtres construits sur les entités et rôles réels (affectations), sans filtre MFA (non exposé par l’API).
  const filtresFiliales = referentiels
    ? [
        { valeur: "", libelle: `Toutes les entités (${referentiels.entites.length})` },
        ...referentiels.entites.map((e) => ({ valeur: e.id, libelle: e.racine ? `${e.libelle} (organisation)` : e.libelle })),
      ]
    : FILTRE_FILIALES;
  const filtresRoles = referentiels ? [{ valeur: "", libelle: "Tous les rôles" }, ...referentiels.roles.map((r) => ({ valeur: r.id, libelle: r.libelle }))] : FILTRE_ROLES;
  const [recherche, setRecherche] = useState("");
  const [filiale, setFiliale] = useState("");
  const [role, setRole] = useState("");
  const [mfa, setMfa] = useState("");
  const [selection, setSelection] = useState<Set<string>>(() => new Set(comptes.filter((c) => c.selectionParDefaut).map((c) => c.id)));
  const [ouvert, setOuvert] = useState<string | null>(comptes[0]?.id ?? null);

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
      toast({ title: "Aucun utilisateur sélectionné", description: "Cochez au moins un compte dans le tableau.", tone: "warning" });
      return;
    }
    const noms = comptes.filter((c) => selection.has(c.id)).map((c) => `${c.prenom} ${c.nom}`);
    toast({ title: titre, description: noms.join(", ") });
  };
  const pageIndisponible = () => toast({ title: "Page non disponible", description: "Seule la première page de l'annuaire est chargée en démonstration.", tone: "info" });

  return (
    <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
      <div className={cn("flex flex-col gap-space-xl", compteOuvert ? "xl:col-span-7" : "xl:col-span-12")}>
        <div className="flex flex-col gap-space-md rounded-lg bg-surface-container-lowest p-space-xl shadow-xs">
          <div className="flex flex-col items-center justify-between gap-space-sm md:flex-row">
            <div className="relative w-full md:w-80">
              <span className="material-symbols-outlined absolute top-2.5 left-space-md text-icon-md text-on-surface-variant">search</span>
              <input
                type="text"
                aria-label="Rechercher un utilisateur"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className={cn(CHAMP, "w-full pr-3 pl-9 placeholder:text-on-surface-variant focus:bg-surface-container-lowest")}
                placeholder="Rechercher par nom, e-mail, matricule..."
              />
            </div>
            <div className="flex w-full items-center gap-2 overflow-x-auto pb-1 md:w-auto md:pb-0">
              {[
                { label: referentiels ? "Entité" : "Filiale", valeur: filiale, set: setFiliale, options: filtresFiliales },
                { label: "Rôle", valeur: role, set: setRole, options: filtresRoles },
                ...(referentiels ? [] : [{ label: "Conformité MFA", valeur: mfa, set: setMfa, options: FILTRE_MFA }]),
              ].map((f) => (
                <select key={f.label} aria-label={f.label} value={f.valeur} onChange={(e) => f.set(e.target.value)} className={cn(CHAMP, "cursor-pointer px-3 font-label-md")}>
                  {f.options.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {o.libelle}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-space-sm rounded bg-surface-container-low p-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-icon-md text-primary-container">{selection.size > 0 ? "check_box" : "check_box_outline_blank"}</span>
              <span className="font-label-md text-label-sm font-semibold text-primary">
                Actions groupées ({selection.size} sélectionné{selection.size > 1 ? "s" : ""})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => actionGroupee("Réassignation d'entité demandée")} className={cn(BOUTON_GROUPE, "text-on-surface hover:bg-surface-container")}>
                <span className="material-symbols-outlined text-icon-sm">account_tree</span>
                <span>Réassigner entité</span>
              </button>
              <button type="button" onClick={() => actionGroupee("Réinitialisation MFA forcée")} className={cn(BOUTON_GROUPE, "text-on-surface hover:bg-surface-container")}>
                <span className="material-symbols-outlined text-icon-sm">lock_reset</span>
                <span>Forcer réinitialisation MFA</span>
              </button>
              <button type="button" onClick={() => actionGroupee("Comptes suspendus")} className={cn(BOUTON_GROUPE, "text-error hover:bg-error-container")}>
                <span className="material-symbols-outlined text-icon-sm">block</span>
                <span>Suspendre</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body-sm text-body-sm">
              <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase select-none">
                <tr>
                  <th className="w-8 px-3 py-3" scope="col">
                    <input type="checkbox" aria-label="Tout sélectionner" checked={selection.size > 0} onChange={toutBasculer} className={CASE} />
                  </th>
                  <th className="px-3 py-3" scope="col">
                    Nom &amp; Matricule
                  </th>
                  <th className="px-3 py-3" scope="col">
                    Rôle Principal
                  </th>
                  <th className="px-3 py-3" scope="col">
                    Entités Assignées
                  </th>
                  <th className="px-3 py-3" scope="col">
                    Conformité MFA
                  </th>
                  <th className="px-3 py-3 text-right" scope="col">
                    Dernière Connexion
                  </th>
                  <th className="px-3 py-3" scope="col">
                    Statut
                  </th>
                  <th className="px-3 py-3 text-center" scope="col">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-0 text-on-surface">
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
                        <input type="checkbox" aria-label={`Sélectionner ${c.prenom} ${c.nom}`} checked={selection.has(c.id)} onChange={() => basculer(c.id)} className={CASE} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-mini font-bold", AVATAR[c.avatar])}>{c.initiales}</div>
                          <div>
                            <div className={cn("font-label-md text-label-md font-semibold", actif ? "flex items-center gap-1 text-primary" : "text-on-surface")}>
                              {c.prenom} {c.nom}
                              {c.eidas && (
                                <span className="material-symbols-outlined text-icon-xs text-primary" title="Accréditation eIDAS active">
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
                          <span>{c.mfa.libelle}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-small text-on-surface-variant">
                        {c.derniereConnexion.libelle}
                        {c.derniereConnexion.precision && <span className="text-tiny opacity-75"> {c.derniereConnexion.precision}</span>}
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn("rounded px-2 py-0.5 text-mini font-semibold", STATUT[c.statut.code])}>{c.statut.libelle}</span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          title="Options"
                          aria-label={`Options pour ${c.prenom} ${c.nom}`}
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
                      Aucun utilisateur ne correspond aux filtres sélectionnés.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-center justify-between gap-space-sm bg-surface-container-lowest px-space-md py-3 sm:flex-row">
            <div className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
              <span className="tabular">
                Affichage de {visibles.length ? 1 : 0} à {visibles.length} sur {filtre ? visibles.length : totalMembres} utilisateurs
              </span>
              <span className="text-surface-container-highest">|</span>
              <label className="flex items-center gap-1">
                <span>Lignes:</span>
                <select className="cursor-pointer rounded bg-surface-container-low px-1.5 py-0.5 text-caption font-semibold text-on-surface">
                  {pagination.lignesParPage.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-1 font-label-md text-label-sm">
              <button type="button" disabled className="rounded bg-surface-container-low px-2.5 py-1 text-on-surface-variant hover:bg-surface-container disabled:opacity-50">
                Précédent
              </button>
              <button type="button" aria-current="page" className="h-7 w-7 rounded bg-primary-container font-bold text-on-primary">
                1
              </button>
              {[2, 3].map((p) => (
                <button key={p} type="button" onClick={pageIndisponible} className="h-7 w-7 rounded text-on-surface hover:bg-surface-container-high">
                  {p}
                </button>
              ))}
              <span className="px-1 text-on-surface-variant">...</span>
              <button type="button" onClick={pageIndisponible} className="h-7 w-7 rounded text-on-surface hover:bg-surface-container-high">
                {pagination.pages}
              </button>
              <button type="button" onClick={pageIndisponible} className="rounded bg-surface-container-low px-2.5 py-1 text-on-surface hover:bg-surface-container">
                Suivant
              </button>
            </div>
          </div>
        </div>
      </div>

      {compteOuvert && <ProfilUtilisateur key={compteOuvert.id} compte={compteOuvert} referentiels={annuaire.referentiels} onFermer={() => setOuvert(null)} />}
    </div>
  );
}

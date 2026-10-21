"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui";
import type { NiveauRisque } from "@/types/commun";
import type { Droit, IdModule, MatriceRole, ModificationDroits, RoleRbac, RolesPermissions } from "@/types/administration-roles";
import { basculerDroit, detecterConflits, ecarts, type ConflitSod } from "./sod";

export type NouveauRole = { libelle: string; description: string; criticite: NiveauRisque; perimetre: string[]; modeleId: string };

type ContexteRoles = {
  donnees: RolesPermissions;
  roles: RoleRbac[];
  selection: RoleRbac;
  selectionner: (id: string) => void;
  /** Matrice affichée (brouillon s'il existe, sinon dernière version enregistrée). */
  matrice: (id: string) => MatriceRole;
  enregistree: (id: string) => MatriceRole;
  modifications: number;
  basculer: (module: IdModule, droit: Droit) => void;
  annuler: () => void;
  enregistrer: () => void;
  conflits: ConflitSod[];
  journal: ModificationDroits[];
  creationOuverte: boolean;
  ouvrirCreation: () => void;
  fermerCreation: () => void;
  creer: (r: NouveauRole) => void;
  dupliquer: () => void;
};

const Contexte = createContext<ContexteRoles | null>(null);

export function useRoles() {
  const c = useContext(Contexte);
  if (!c) throw new Error("useRoles doit être utilisé dans <RolesProvider>");
  return c;
}

const maintenant = () => `Aujourd'hui ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;

/** État local de l'écran Rôles & permissions : catalogue, matrices (brouillons), conflits SoD et journal. */
export function RolesProvider({ donnees, children }: { donnees: RolesPermissions; children: ReactNode }) {
  const toast = useToast();
  const [roles, setRoles] = useState<RoleRbac[]>(donnees.roles);
  const [selectionId, setSelectionId] = useState(donnees.roles[0].id);
  const [enregistrees, setEnregistrees] = useState<Record<string, MatriceRole>>(() => Object.fromEntries(donnees.roles.map((r) => [r.id, r.matrice])));
  const [brouillons, setBrouillons] = useState<Record<string, MatriceRole>>({});
  const [journal, setJournal] = useState<ModificationDroits[]>(donnees.journal);
  const [creationOuverte, setCreationOuverte] = useState(false);

  const selection = roles.find((r) => r.id === selectionId) ?? roles[0];
  const enregistree = (id: string) => enregistrees[id];
  const matrice = (id: string) => brouillons[id] ?? enregistrees[id];
  const modifications = brouillons[selection.id] ? ecarts(brouillons[selection.id], enregistrees[selection.id]) : 0;

  const courantes = useMemo(() => ({ ...enregistrees, ...brouillons }), [enregistrees, brouillons]);
  const conflits = useMemo(() => detecterConflits(roles, courantes, donnees.reglesSod, donnees.derogations), [roles, courantes, donnees]);

  const tracer = (action: string, icone: string, roleId: string, detail: string) =>
    setJournal((j) => [
      {
        id: `local-${j.length + 1}`,
        horodatage: maintenant(),
        auteur: donnees.utilisateurCourant,
        action,
        icone,
        roleId,
        detail,
        ticket: `CHG-2025-0${32 + j.length - donnees.journal.length}`,
        statut: "attente",
      },
      ...j,
    ]);

  const ajouterRole = (role: RoleRbac) => {
    setRoles((l) => [...l, role]);
    setEnregistrees((e) => ({ ...e, [role.id]: role.matrice }));
    setSelectionId(role.id);
  };
  const nouvelId = () => `perso-${roles.length + 1}`;
  const nouveauCode = () => `ROLE-PERSO-${String(roles.length - donnees.roles.length + 1).padStart(2, "0")}`;

  const valeur: ContexteRoles = {
    donnees,
    roles,
    selection,
    selectionner: setSelectionId,
    matrice,
    enregistree,
    modifications,
    basculer: (module, droit) => {
      if (selection.verrouille) return;
      const base = matrice(selection.id);
      const suivante = { ...base, [module]: basculerDroit(base[module], droit) };
      setBrouillons((b) => {
        const n = { ...b };
        if (ecarts(suivante, enregistrees[selection.id]) === 0) delete n[selection.id];
        else n[selection.id] = suivante;
        return n;
      });
    },
    annuler: () => {
      setBrouillons((b) => {
        const n = { ...b };
        delete n[selection.id];
        return n;
      });
      toast({ title: "Modifications annulées", description: `Matrice du rôle « ${selection.libelle} » rétablie.`, tone: "info" });
    },
    enregistrer: () => {
      const brouillon = brouillons[selection.id];
      if (!brouillon) return;
      const nb = ecarts(brouillon, enregistrees[selection.id]);
      const ouverts = conflits.filter((c) => c.role.id === selection.id && !c.derogation).length;
      setEnregistrees((e) => ({ ...e, [selection.id]: brouillon }));
      setBrouillons((b) => {
        const n = { ...b };
        delete n[selection.id];
        return n;
      });
      tracer("Matrice modifiée", "edit_square", selection.id, `${nb} droit${nb > 1 ? "s" : ""} modifié${nb > 1 ? "s" : ""} ; soumis à double validation.`);
      toast({
        title: "Matrice soumise à validation",
        description: ouverts
          ? `${nb} changement${nb > 1 ? "s" : ""} pour « ${selection.libelle} » ; ${ouverts} conflit${ouverts > 1 ? "s" : ""} SoD à justifier avant approbation.`
          : `${nb} changement${nb > 1 ? "s" : ""} pour « ${selection.libelle} » en attente du second valideur (quatre yeux).`,
        tone: ouverts ? "warning" : "success",
      });
    },
    conflits,
    journal,
    creationOuverte,
    ouvrirCreation: () => setCreationOuverte(true),
    fermerCreation: () => setCreationOuverte(false),
    creer: ({ libelle, description, criticite, perimetre, modeleId }) => {
      const modele = roles.find((r) => r.id === modeleId);
      const base = modele ? matrice(modele.id) : (Object.fromEntries(donnees.modules.map((m) => [m.id, { lecture: m.id !== "administration", contribution: false, validation: false, admin: false }])) as MatriceRole);
      const role: RoleRbac = {
        id: nouvelId(),
        code: nouveauCode(),
        libelle,
        description: description || "Rôle personnalisé en attente de première affectation.",
        type: "personnalise",
        criticite,
        perimetre,
        membres: 0,
        titulaires: [],
        mfa: modele?.mfa ?? "MFA standard (TOTP)",
        derniereRevue: "Jamais",
        proprietaire: "RCCI Groupe",
        matrice: base,
      };
      ajouterRole(role);
      setCreationOuverte(false);
      tracer("Rôle créé", "add_moderator", role.id, modele ? `Créé à partir du modèle « ${modele.libelle} ».` : "Créé avec un socle en lecture seule.");
      toast({ title: "Rôle créé", description: `« ${libelle} » (${role.code}) ajouté au catalogue, sans membre pour l'instant.` });
    },
    dupliquer: () => {
      const libelle = `Copie de ${selection.libelle}`;
      const role: RoleRbac = {
        ...selection,
        id: nouvelId(),
        code: nouveauCode(),
        libelle,
        type: "personnalise",
        verrouille: false,
        membres: 0,
        titulaires: [],
        derniereRevue: "Jamais",
        matrice: matrice(selection.id),
      };
      ajouterRole(role);
      tracer("Rôle dupliqué", "content_copy", role.id, `Copie de « ${selection.libelle} » (${selection.code}).`);
      toast({ title: "Rôle dupliqué", description: `« ${libelle} » reprend la matrice de ${selection.code} ; ajustez-la avant toute affectation.` });
    },
  };

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

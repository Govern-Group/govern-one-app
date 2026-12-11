"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui";
import type { Delegation, RegistreDelegations } from "@/types/gouvernance-delegations";
import { dateFr } from "./outils";
import { useT } from "@/i18n/client";

export type Modale = { type: "nouvelle" } | { type: "revoquer"; id: string } | { type: "prolonger"; id: string } | null;

type Contexte = {
  registre: RegistreDelegations;
  delegations: Delegation[];
  selectionId: string;
  selectionner: (id: string, defiler?: boolean) => void;
  modale: Modale;
  ouvrir: (m: Modale) => void;
  ajouter: (d: Delegation) => void;
  revoquer: (id: string, motif: string) => void;
  prolonger: (id: string, fin: string) => void;
};

const Ctx = createContext<Contexte | null>(null);

const AUTEUR = "A. Okonkwo (RCCI)";

/** État local du registre (ajouts, révocations, prolongations sur les données simulées). */
export function DelegationsProvider({ registre, children }: { registre: RegistreDelegations; children: ReactNode }) {
  const t = useT();
  const toast = useToast();
  const [delegations, setDelegations] = useState(registre.delegations);
  const [selectionId, setSelectionId] = useState(registre.delegations[0]?.id ?? "");
  const [modale, setModale] = useState<Modale>(null);
  const aujourdhui = dateFr(registre.dateReference);

  const selectionner = useCallback((id: string, defiler?: boolean) => {
    setSelectionId(id);
    if (defiler) document.getElementById("detail-delegation")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const ajouter = useCallback(
    (d: Delegation) => {
      setDelegations((l) => [d, ...l]);
      setSelectionId(d.id);
      setModale(null);
      toast({
        title: t("Délégation {id} enregistrée", { id: d.id }),
        description: t("Statut : {v1}. L'acte est prêt pour la signature électronique qualifiée.", { v1: d.statut === "active" ? "active" : "planifiée" }),
      });
    },
    [toast],
  );

  const revoquer = useCallback(
    (id: string, motif: string) => {
      setDelegations((l) =>
        l.map((d) =>
          d.id === id
            ? {
                ...d,
                statut: "revoquee",
                revocation: { date: registre.dateReference, motif },
                historique: [...d.historique, { date: aujourdhui, libelle: t("Délégation révoquée · {motif}", { motif }), auteur: AUTEUR, icone: "block" }],
              }
            : d,
        ),
      );
      setModale(null);
      toast({ title: t("Délégation {id} révoquée", { id }), description: t("Le délégataire et les contreparties bancaires vont être notifiés."), tone: "warning" });
    },
    [aujourdhui, registre.dateReference, toast],
  );

  const prolonger = useCallback(
    (id: string, fin: string) => {
      setDelegations((l) =>
        l.map((d) =>
          d.id === id
            ? { ...d, fin, historique: [...d.historique, { date: aujourdhui, libelle: t("Prolongation jusqu'au {v1} (avenant à signer)", { v1: dateFr(fin) }), auteur: AUTEUR, icone: "update" }] }
            : d,
        ),
      );
      setModale(null);
      toast({ title: t("Délégation {id} prolongée", { id }), description: t("Nouvelle échéance : {v1}. Avenant envoyé en signature eIDAS.", { v1: dateFr(fin) }) });
    },
    [aujourdhui, toast],
  );

  const valeur = useMemo(
    () => ({ registre, delegations, selectionId, selectionner, modale, ouvrir: setModale, ajouter, revoquer, prolonger }),
    [registre, delegations, selectionId, selectionner, modale, ajouter, revoquer, prolonger],
  );
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function useDelegations() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDelegations doit être utilisé dans DelegationsProvider");
  return c;
}

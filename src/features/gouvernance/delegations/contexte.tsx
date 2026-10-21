"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui";
import type { Delegation, RegistreDelegations } from "@/types/gouvernance-delegations";
import { dateFr } from "./outils";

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
        title: `Délégation ${d.id} enregistrée`,
        description: `Statut : ${d.statut === "active" ? "active" : "planifiée"}. L'acte est prêt pour la signature électronique qualifiée.`,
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
                historique: [...d.historique, { date: aujourdhui, libelle: `Délégation révoquée — ${motif}`, auteur: AUTEUR, icone: "block" }],
              }
            : d,
        ),
      );
      setModale(null);
      toast({ title: `Délégation ${id} révoquée`, description: "Le délégataire et les contreparties bancaires vont être notifiés.", tone: "warning" });
    },
    [aujourdhui, registre.dateReference, toast],
  );

  const prolonger = useCallback(
    (id: string, fin: string) => {
      setDelegations((l) =>
        l.map((d) =>
          d.id === id
            ? { ...d, fin, historique: [...d.historique, { date: aujourdhui, libelle: `Prolongation jusqu'au ${dateFr(fin)} (avenant à signer)`, auteur: AUTEUR, icone: "update" }] }
            : d,
        ),
      );
      setModale(null);
      toast({ title: `Délégation ${id} prolongée`, description: `Nouvelle échéance : ${dateFr(fin)}. Avenant envoyé en signature eIDAS.` });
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

"use client";

import { type ReactNode, useState, useTransition } from "react";
import { Drawer } from "@/components/ui";
import type { Brut } from "@/lib/api/brut";
import { Vide } from "./blocs-module";
import { useT } from "@/i18n/client";

type Lecture = { donnees?: unknown; erreur?: string };

/** Panneau latéral lu à l’ouverture (détail d’une instance, d’une séance…), avec actualisation après une opération. */
export function usePanneau(lire: (id: string) => Promise<Lecture>) {
  const [ouvert, setOuvert] = useState<{ id: string; ligne: Brut } | null>(null);
  const [detail, setDetail] = useState<Lecture | null>(null);
  const [chargement, demarrer] = useTransition();
  const charger = (id: string) => demarrer(async () => setDetail(await lire(id)));
  return {
    ouvert,
    detail,
    chargement,
    ouvrir: (id: string, ligne: Brut) => {
      setOuvert({ id, ligne });
      setDetail(null);
      charger(id);
    },
    fermer: () => setOuvert(null),
    actualiser: () => ouvert && charger(ouvert.id),
  };
}

export function Panneau({
  panneau,
  titre,
  description,
  largeur = "max-w-4xl",
  children,
}: {
  panneau: ReturnType<typeof usePanneau>;
  titre: string;
  description?: string;
  largeur?: string;
  children: (donnees: Brut) => ReactNode;
}) {
  const t = useT();
  const { ouvert, detail, chargement, fermer, actualiser } = panneau;
  return (
    <Drawer open={!!ouvert} onClose={fermer} title={titre} description={description} width={largeur}>
      {ouvert && (
        <div className="flex flex-col gap-space-lg">
          <button type="button" onClick={actualiser} disabled={chargement} className="self-end text-label-sm font-semibold text-primary-container disabled:opacity-50">
            <span className="material-symbols-outlined align-middle text-icon-sm">refresh</span> {chargement ? t("Lecture…") : t("Actualiser")}
          </button>
          {!detail && <Vide>{t("Chargement…")}</Vide>}
          {detail?.erreur && <Vide>{detail.erreur}</Vide>}
          {detail?.donnees !== undefined && children((detail.donnees ?? {}) as Brut)}
        </div>
      )}
    </Drawer>
  );
}

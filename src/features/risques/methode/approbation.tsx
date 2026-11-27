"use client";

import { useActionState, useState } from "react";
import { Button, Modal, useToast } from "@/components/ui";
import type { VersionMethode } from "@/types/risques-methode";
import { approuverMethode, type EtatApprobation } from "./actions";

/** Approbation d'une version de la méthode, avec confirmation (l'approbation fige la version). */
export function ApprobationMethode({ version, entite }: { version: VersionMethode; entite: string }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatApprobation, FormData>(async (precedent, form) => {
    const suivant = await approuverMethode(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Méthode approuvée", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});

  return (
    <>
      <Button type="button" icon="verified" onClick={() => setOuvert(true)}>
        Approuver la version {version.version}
      </Button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={`Approuver la méthode de ${entite}`}
        description="L’approbation fige la version : échelles, matrice et critères ne seront plus modifiables. Une évolution passera par une nouvelle version et, si besoin, une migration des cotations."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="form-approbation-methode" icon="verified" disabled={enCours}>
              {enCours ? "Approbation…" : "Approuver"}
            </Button>
          </>
        }
      >
        <form id="form-approbation-methode" action={agir} className="flex flex-col gap-space-sm text-body-sm text-on-surface-variant">
          <input type="hidden" name="key" value={version.cle} />
          <input type="hidden" name="version" value={version.version} />
          <input type="hidden" name="hash" value={version.empreinte} />
          <p>
            Version <strong className="text-on-surface tabular">{version.version}</strong> — échelles {version.probabilite.length}×{version.impact.length}, {Object.keys(version.criteres).length}{" "}
            dimensions d’impact.
          </p>
          {version.gabarit && <p>Cette version est le gabarit de départ proposé par Govern One : vérifiez qu’il convient à votre organisation.</p>}
          <p className="font-mono text-tiny break-all">Empreinte : {version.empreinte}</p>
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}

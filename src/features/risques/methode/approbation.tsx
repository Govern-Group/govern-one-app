"use client";

import { startTransition, useActionState, useState } from "react";
import { Button, useToast, WizardModal } from "@/components/ui";
import type { VersionMethode } from "@/types/risques-methode";
import { approuverMethode, type EtatApprobation } from "./actions";
import { useT } from "@/i18n/client";

/** Approbation d'une version de la méthode, avec confirmation (l'approbation fige la version). */
export function ApprobationMethode({ version, entite }: { version: VersionMethode; entite: string }) {
  const t = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatApprobation, FormData>(async (precedent, form) => {
    const suivant = await approuverMethode(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: t("Méthode approuvée"), description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});

  return (
    <>
      <Button type="button" icon="verified" onClick={() => setOuvert(true)}>
        {t("Approuver la version {version}", { version: version.version })}
      </Button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Approuver la méthode de {entite}", { entite })}
        description="L’approbation fige la version : échelles, matrice et critères ne seront plus modifiables. Une évolution passera par une nouvelle version et, si besoin, une migration des cotations."
        icon="verified"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        error={
          etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )
        }
        steps={[
          {
            id: "approbation",
            label: "Approuver",
            nextLabel: "Approuver",
            nextIcon: "verified",
            content: (
              <div className="flex flex-col gap-space-sm text-body-sm text-on-surface-variant">
                <input type="hidden" name="key" value={version.cle} />
                <input type="hidden" name="version" value={version.version} />
                <input type="hidden" name="hash" value={version.empreinte} />
                <p>
                  {t("Version")} <strong className="text-on-surface tabular">{version.version}</strong>{" "}
                  {t("· échelles {length}×{length_}, {length__}", { length: version.probabilite.length, length_: version.impact.length, length__: Object.keys(version.criteres).length })}{" "}
                  {t("dimensions d’impact.")}
                </p>
                {version.gabarit && <p>{t("Cette version est le gabarit de départ proposé par Govern One : vérifiez qu’il convient à votre organisation.")}</p>}
                <p className="font-mono text-tiny break-all">{t("Empreinte : {empreinte}", { empreinte: version.empreinte })}</p>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}

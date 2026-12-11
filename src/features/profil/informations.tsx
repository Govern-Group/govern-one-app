"use client";

import { useState } from "react";
import { Button, CardHeader, Field, Input, Textarea, useToast } from "@/components/ui";
import { useT } from "@/i18n/client";

type Valeurs = { telephone: string; bureau: string; biographie: string };

type Props = { identite: { prenom: string; nom: string; email: string; fonction: string; matricule: string; entite: string }; initial: Valeurs };

/** Informations personnelles : lecture, puis édition des champs modifiables par l'utilisateur. */
export function InformationsPersonnelles({ identite, initial }: Props) {
  const tr = useT();
  const t = useT();
  const toast = useToast();
  const [edition, setEdition] = useState(false);
  const [valeurs, setValeurs] = useState(initial);
  const [brouillon, setBrouillon] = useState(initial);

  const lecture = (libelle: string, valeur: string, note?: string) => (
    <div className="flex flex-col gap-1">
      <span className="text-label-sm text-on-surface-variant">{libelle}</span>
      <span className="text-body-md text-on-surface">{valeur}</span>
      {note && <span className="text-mini text-outline">{note}</span>}
    </div>
  );

  return (
    <section id="informations" className="scroll-mt-24 rounded-full border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <CardHeader
        icon="badge"
        title={t("Informations personnelles")}
        subtitle={t("Les données d'identité proviennent du SIRH et ne sont modifiables que par l'administration.")}
        actions={
          edition ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setBrouillon(valeurs);
                  setEdition(false);
                }}
              >
                {tr("Annuler")}
              </Button>
              <Button
                size="sm"
                icon="check"
                onClick={() => {
                  setValeurs(brouillon);
                  setEdition(false);
                  toast({ title: "Profil mis à jour", description: "Vos coordonnées ont été enregistrées." });
                }}
              >
                {tr("Enregistrer")}
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" icon="edit" onClick={() => setEdition(true)}>
              {tr("Modifier")}
            </Button>
          )
        }
      />
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
        {/* Nom, fonction, entité et matricule figurent déjà sur la carte d’identité, en haut de la page. */}
        {lecture(t("Adresse e-mail professionnelle"), identite.email, t("Identifiant de connexion SSO"))}
        {edition ? (
          <Field label={t("Téléphone professionnel")} htmlFor="profil-telephone">
            <Input id="profil-telephone" value={brouillon.telephone} onChange={(e) => setBrouillon({ ...brouillon, telephone: e.target.value })} />
          </Field>
        ) : (
          lecture(t("Téléphone professionnel"), valeurs.telephone)
        )}
        {edition ? (
          <Field label={t("Bureau")} htmlFor="profil-bureau">
            <Input id="profil-bureau" value={brouillon.bureau} onChange={(e) => setBrouillon({ ...brouillon, bureau: e.target.value })} />
          </Field>
        ) : (
          lecture(t("Bureau"), valeurs.bureau)
        )}
        <div className="md:col-span-2">
          {edition ? (
            <Field label={t("Présentation")} htmlFor="profil-bio" hint={t("Visible par les membres de votre entité.")}>
              <Textarea id="profil-bio" rows={3} value={brouillon.biographie} onChange={(e) => setBrouillon({ ...brouillon, biographie: e.target.value })} />
            </Field>
          ) : (
            lecture(t("Présentation"), valeurs.biographie)
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { Button, CardHeader, Field, Input, Textarea, useToast } from "@/components/ui";

type Valeurs = { telephone: string; bureau: string; biographie: string };

type Props = {
  identite: { prenom: string; nom: string; email: string; fonction: string; matricule: string; entite: string };
  initial: Valeurs;
};

/** Informations personnelles : lecture, puis édition des champs modifiables par l'utilisateur. */
export function InformationsPersonnelles({ identite, initial }: Props) {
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
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <CardHeader
        icon="badge"
        title="Informations personnelles"
        subtitle="Les données d'identité proviennent du SIRH et ne sont modifiables que par l'administration."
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
                Annuler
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
                Enregistrer
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" icon="edit" onClick={() => setEdition(true)}>
              Modifier
            </Button>
          )
        }
      />
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
        {lecture("Prénom et nom", `${identite.prenom} ${identite.nom}`, "Source : SIRH")}
        {lecture("Matricule", identite.matricule, "Source : SIRH")}
        {lecture("Adresse e-mail professionnelle", identite.email, "Identifiant de connexion SSO")}
        {lecture("Fonction", identite.fonction)}
        {lecture("Entité de rattachement", identite.entite)}
        {edition ? (
          <Field label="Téléphone professionnel" htmlFor="profil-telephone">
            <Input id="profil-telephone" value={brouillon.telephone} onChange={(e) => setBrouillon({ ...brouillon, telephone: e.target.value })} />
          </Field>
        ) : (
          lecture("Téléphone professionnel", valeurs.telephone)
        )}
        {edition ? (
          <Field label="Bureau" htmlFor="profil-bureau">
            <Input id="profil-bureau" value={brouillon.bureau} onChange={(e) => setBrouillon({ ...brouillon, bureau: e.target.value })} />
          </Field>
        ) : (
          lecture("Bureau", valeurs.bureau)
        )}
        <div className="md:col-span-2">
          {edition ? (
            <Field label="Présentation" htmlFor="profil-bio" hint="Visible par les membres de votre entité.">
              <Textarea id="profil-bio" rows={3} value={brouillon.biographie} onChange={(e) => setBrouillon({ ...brouillon, biographie: e.target.value })} />
            </Field>
          ) : (
            lecture("Présentation", valeurs.biographie)
          )}
        </div>
      </div>
    </section>
  );
}

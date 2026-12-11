"use client";

import { useState, type FormEvent } from "react";
import { Badge, Field, Input, Modal, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CoordonneesFacturation, MoyenPaiement } from "@/types/administration-offre";
import { BOUTON_CARTE, CARTE, EnTeteBloc, RUBRIQUE } from "./commun";
import { useT } from "@/i18n/client";

const BOUTON_PRINCIPAL = "flex h-8 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary";
const MODES_ENVOI = ["E-mail et portail (PDF signé eIDAS)", "Portail uniquement", "E-mail uniquement"];

/** Moyens de paiement (valeurs masquées) et coordonnées de facturation modifiables. */
export function Facturation({ moyens, coordonnees }: { moyens: MoyenPaiement[]; coordonnees: CoordonneesFacturation }) {
  return (
    <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-2">
      <MoyensPaiement moyens={moyens} />
      <Coordonnees initiales={coordonnees} />
    </div>
  );
}

function MoyensPaiement({ moyens }: { moyens: MoyenPaiement[] }) {
  const tr = useT();
  const t = useT();
  const toast = useToast();
  const [parDefaut, setParDefaut] = useState(() => moyens.find((m) => m.parDefaut)?.id ?? moyens[0]?.id);

  const definir = (m: MoyenPaiement) => {
    setParDefaut(m.id);
    toast({ title: t("Moyen de paiement par défaut modifié"), description: t("{libelle} ({masque}) sera utilisé pour les prochaines factures.", { libelle: m.libelle, masque: m.masque }) });
  };

  return (
    <section className={CARTE} aria-labelledby="titre-paiement">
      <EnTeteBloc
        icone="payments"
        titre={<span id="titre-paiement">{tr("Moyens de paiement")}</span>}
        description={t("Les coordonnées bancaires sont masquées ; seuls les 4 derniers caractères sont affichés.")}
      />
      <ul className="flex flex-col gap-space-sm">
        {moyens.map((m) => {
          const estDefaut = m.id === parDefaut;
          return (
            <li
              key={m.id}
              className={cn(
                "flex flex-col gap-space-sm rounded-lg border p-space-md",
                estDefaut ? "border-primary-container/40 bg-primary-fixed/20" : "border-outline-variant/50 bg-surface-container-lowest",
              )}
            >
              <div className="flex min-w-0 flex-1 items-start gap-space-md">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-primary-container">
                  <span className="material-symbols-outlined text-icon-xl">{m.icone}</span>
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-space-sm">
                    <span className="font-label-md text-label-sm font-semibold text-on-surface">{t(m.libelle)}</span>
                    {estDefaut && (
                      <Badge tone="secondary" size="xs" icon="check">
                        {t("Par défaut")}
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-body-sm text-on-surface tabular" aria-label={t("Numéro masqué se terminant par {v1}", { v1: m.masque.slice(-4) })}>
                    {m.masque}
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant">{m.detail}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm pl-13">
                {!estDefaut && (
                  <button type="button" onClick={() => definir(m)} className={BOUTON_CARTE}>
                    {t("Définir par défaut")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    toast({
                      title: "Lien sécurisé envoyé",
                      description: "Le remplacement se fait sur la page de paiement certifiée PCI DSS du prestataire ; Govern One ne stocke aucune donnée bancaire.",
                      tone: "info",
                    })
                  }
                  className={BOUTON_CARTE}
                >
                  {t("Remplacer")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col items-start gap-space-sm border-t border-outline-variant/40 pt-space-md 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <span className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-secondary">lock</span>
          {t("Paiements traités par un prestataire certifié PCI DSS.")}
        </span>
        <button
          type="button"
          onClick={() =>
            toast({
              title: "Ajout d'un moyen de paiement",
              description: "Un lien de saisie sécurisée a été envoyé à la Direction Financière Groupe (validité 24 h).",
              tone: "info",
            })
          }
          className={BOUTON_CARTE}
        >
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">add</span>
          {t("Ajouter un moyen de paiement")}
        </button>
      </div>
    </section>
  );
}

function Coordonnees({ initiales }: { initiales: CoordonneesFacturation }) {
  const tr = useT();
  const t = useT();
  const toast = useToast();
  const [coordonnees, setCoordonnees] = useState(initiales);
  const [edition, setEdition] = useState(false);

  const enregistrer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const valeur = (cle: keyof CoordonneesFacturation) => String(donnees.get(cle) ?? coordonnees[cle]).trim() || coordonnees[cle];
    setCoordonnees({
      ...coordonnees,
      raisonSociale: valeur("raisonSociale"),
      adresse: valeur("adresse"),
      ville: valeur("ville"),
      contact: valeur("contact"),
      email: valeur("email"),
      bonCommande: valeur("bonCommande"),
      envoi: valeur("envoi"),
    });
    setEdition(false);
    toast({ title: t("Coordonnées de facturation mises à jour"), description: t("Elles s'appliqueront à partir de la prochaine facture émise.") });
  };

  const lignes = [
    { libelle: t("Raison sociale"), valeur: `${coordonnees.raisonSociale} · ${coordonnees.entite}` },
    { libelle: t("Adresse"), valeur: `${coordonnees.adresse}, ${coordonnees.ville} (${coordonnees.pays})` },
    { libelle: t("Identifiant fiscal"), valeur: coordonnees.identifiantFiscal, tabular: true },
    { libelle: t("Destinataire"), valeur: `${coordonnees.contact} • ${coordonnees.email}` },
    { libelle: t("Bon de commande"), valeur: coordonnees.bonCommande, tabular: true },
    { libelle: t("Envoi des factures"), valeur: coordonnees.envoi },
  ];

  return (
    <section className={CARTE} aria-labelledby="titre-coordonnees">
      <EnTeteBloc icone="contact_mail" titre={<span id="titre-coordonnees">{tr("Coordonnées de facturation")}</span>} description={t("Mentions reportées sur chaque facture émise.")}>
        <button type="button" onClick={() => setEdition(true)} className={BOUTON_CARTE}>
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">edit</span>
          {t("Modifier")}
        </button>
      </EnTeteBloc>
      <dl className="grid grid-cols-1 gap-x-space-xl gap-y-space-md sm:grid-cols-2">
        {lignes.map((l) => (
          <div key={l.libelle} className="flex min-w-0 flex-col gap-0.5">
            <dt className={RUBRIQUE}>{t(l.libelle)}</dt>
            <dd className={cn("font-body-sm text-body-sm font-medium break-words text-on-surface", l.tabular && "tabular")}>{l.valeur}</dd>
          </div>
        ))}
      </dl>

      <Modal
        open={edition}
        onClose={() => setEdition(false)}
        title={t("Modifier les coordonnées de facturation")}
        description={t("Les factures déjà émises ne sont pas modifiées.")}
        footer={
          <>
            <button type="button" onClick={() => setEdition(false)} className={BOUTON_CARTE}>
              {tr("Annuler")}
            </button>
            <button type="submit" form="form-coordonnees" className={BOUTON_PRINCIPAL}>
              {tr("Enregistrer")}
            </button>
          </>
        }
      >
        <form id="form-coordonnees" onSubmit={enregistrer} className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label={t("Raison sociale")} htmlFor="raisonSociale" required className="sm:col-span-2">
            <Input id="raisonSociale" name="raisonSociale" defaultValue={coordonnees.raisonSociale} required />
          </Field>
          <Field label={t("Adresse")} htmlFor="adresse" className="sm:col-span-2">
            <Input id="adresse" name="adresse" defaultValue={coordonnees.adresse} />
          </Field>
          <Field label={t("Ville")} htmlFor="ville">
            <Input id="ville" name="ville" defaultValue={coordonnees.ville} />
          </Field>
          <Field label={t("N° de bon de commande")} htmlFor="bonCommande">
            <Input id="bonCommande" name="bonCommande" defaultValue={coordonnees.bonCommande} className="w-full tabular" />
          </Field>
          <Field label={t("Destinataire")} htmlFor="contact">
            <Input id="contact" name="contact" defaultValue={coordonnees.contact} />
          </Field>
          <Field label={t("E-mail de facturation")} htmlFor="email" required>
            <Input id="email" name="email" type="email" defaultValue={coordonnees.email} required />
          </Field>
          <Field label={t("Envoi des factures")} htmlFor="envoi" className="sm:col-span-2">
            <Select id="envoi" name="envoi" defaultValue={coordonnees.envoi} options={MODES_ENVOI} />
          </Field>
        </form>
      </Modal>
    </section>
  );
}

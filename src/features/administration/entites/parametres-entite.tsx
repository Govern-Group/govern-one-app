"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Badge, Button, Field, Input, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Devise, Entite } from "@/types/administration-entites";
import { Interrupteur } from "../interrupteur";
import { CARTE, DEVISES, FUSEAUX, RESIDENCES, SURTITRE, formatNombre } from "./constantes";
import { useT } from "@/i18n/client";

const BLOC = "flex min-w-0 flex-col gap-space-md rounded-lg border border-outline-variant/50 p-space-lg";

function TitreBloc({ icone, titre, aide }: { icone: string; titre: string; aide: string }) {
  return (
    <div className="flex items-start gap-space-sm">
      <span className="material-symbols-outlined mt-0.5 text-icon-lg text-primary-container">{icone}</span>
      <div>
        <h3 className="font-label-md text-label-md font-semibold text-on-surface">{titre}</h3>
        <p className="font-caption text-caption text-on-surface-variant">{aide}</p>
      </div>
    </div>
  );
}

function LigneBascule({ id, titre, detail, defaultChecked }: { id: string; titre: string; detail: string; defaultChecked: boolean }) {
  return (
    <div className="flex items-center justify-between gap-space-md">
      <div className="min-w-0">
        <div className="font-label-md text-label-sm font-semibold text-on-surface">{titre}</div>
        <p className="font-caption text-caption text-on-surface-variant">{detail}</p>
      </div>
      <Interrupteur id={id} label={titre} defaultChecked={defaultChecked} className="shrink-0" />
    </div>
  );
}

function ChampUnite({ id, unite, children }: { id: string; unite: string; children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <label htmlFor={id} className="pointer-events-none absolute top-1/2 right-space-md -translate-y-1/2 font-mono text-caption text-on-surface-variant">
        {unite}
      </label>
    </div>
  );
}

/** Paramètres propres à l'entité : localisation, seuils, SSO et isolation des données. « Annuler » rétablit les valeurs enregistrées. */
export function ParametresEntite({ entite, integre }: { entite: Entite; integre?: boolean }) {
  const t = useT();
  const toast = useToast();
  const p = entite.parametres;
  const [version, setVersion] = useState(0);
  const [devise, setDevise] = useState<Devise>(p.devise);
  const [modeSso, setModeSso] = useState(p.sso.mode);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const prefixe = `${entite.id}-${version}`;

  const annuler = () => {
    setVersion((v) => v + 1);
    setDevise(p.devise);
    setModeSso(p.sso.mode);
    setErreurs([]);
    toast({ title: t("Modifications annulées"), description: t("Paramètres enregistrés de {nom} rétablis.", { nom: entite.nom }), tone: "info" });
  };

  const enregistrer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const invalides = p.seuils.filter((s) => {
      const brut = String(donnees.get(`seuil-${s.id}`) ?? "").replace(/\s/g, "");
      return !/^\d+$/.test(brut) || Number(brut) <= 0;
    });
    setErreurs(invalides.map((s) => s.id));
    if (invalides.length > 0) {
      toast({ title: t("Seuils invalides"), description: t("Saisissez un montant entier strictement positif."), tone: "warning" });
      return;
    }
    toast({ title: t("Paramètres de l'entité enregistrés"), description: t("{nom} · modification journalisée et soumise à la double validation du RCCI Groupe.", { nom: entite.nom }) });
  };

  return (
    <form key={prefixe} onSubmit={enregistrer} aria-label={t("Paramètres · {nom}", { nom: entite.nom })} className={cn(!integre && CARTE, "flex flex-col gap-space-lg")}>
      <div className="flex flex-col justify-between gap-space-sm md:flex-row md:items-start">
        <div className="flex flex-col gap-space-xs">
          <span className={SURTITRE}>{t("Paramètres de l'entité")}</span>
          {!integre && <h2 className="font-headline-sm text-headline-sm text-on-surface">{entite.nomCourt}</h2>}
        </div>
        <Badge tone="outline" size="xs" icon="history" className="self-start">
          {t("Revue le {derniereRevue}", { derniereRevue: entite.derniereRevue })}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
        <fieldset className={BLOC}>
          <TitreBloc icone="schedule" titre={t("Localisation & devise")} aide={t("Horodatage des preuves, échéances et devise de reporting prudentiel.")} />
          <Field label={t("Fuseau horaire")} htmlFor={`${prefixe}-fuseau`}>
            <Select id={`${prefixe}-fuseau`} name="fuseau" defaultValue={p.fuseau} options={FUSEAUX} />
          </Field>
          <Field label={t("Devise de l'entité")} htmlFor={`${prefixe}-devise`} hint={entite.parent ? t("Conversion en XOF pour la consolidation Groupe.") : t("Devise de consolidation du Groupe.")}>
            <Select id={`${prefixe}-devise`} name="devise" value={devise} onChange={(e) => setDevise(e.target.value as Devise)} options={DEVISES} />
          </Field>
        </fieldset>

        <fieldset className={BLOC}>
          <TitreBloc icone="tune" titre={t("Seuils d'alerte")} aide={t("Déclenchent les escalades et déclarations réglementaires de l'entité.")} />
          {p.seuils.map((s) => {
            const id = `${prefixe}-seuil-${s.id}`;
            const invalide = erreurs.includes(s.id);
            return (
              <Field key={s.id} label={t(s.libelle)} htmlFor={id} error={invalide ? t("Montant entier strictement positif attendu.") : undefined}>
                <ChampUnite id={id} unite={s.unite.startsWith("/") ? s.unite : devise}>
                  <Input id={id} name={`seuil-${s.id}`} inputMode="numeric" defaultValue={formatNombre(s.valeur)} invalid={invalide} title={t(s.aide)} className="pr-14 text-right font-mono tabular" />
                </ChampUnite>
              </Field>
            );
          })}
        </fieldset>

        <fieldset className={BLOC}>
          <TitreBloc icone="hub" titre={t("SSO de l'entité")} aide={t("Fédération d'identité et provisionnement des comptes de l'entité.")} />
          <div role="radiogroup" aria-label={t("Mode d'authentification")} className="grid grid-cols-2 gap-1 rounded-lg bg-surface-container-low p-1">
            {(
              [
                { valeur: "herite", libelle: t("Hérité du Groupe") },
                { valeur: "dedie", libelle: t("IdP dédié") },
              ] as const
            ).map((m) => (
              <button
                key={m.valeur}
                type="button"
                role="radio"
                aria-checked={modeSso === m.valeur}
                onClick={() => setModeSso(m.valeur)}
                className={cn(
                  "h-8 rounded font-label-md text-label-sm font-semibold transition-colors",
                  modeSso === m.valeur ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {t(m.libelle)}
              </button>
            ))}
          </div>
          <Field label={t("Fournisseur d'identité")} htmlFor={`${prefixe}-idp`}>
            <Input
              key={modeSso}
              id={`${prefixe}-idp`}
              name="idp"
              defaultValue={modeSso === p.sso.mode ? p.sso.fournisseur : modeSso === "herite" ? "Azure AD Groupe (SAML 2.0)" : ""}
              placeholder={t("Ex. Okta Filiale (SAML 2.0)")}
              disabled={modeSso === "herite"}
            />
          </Field>
          <Field label={t("Domaine de messagerie autorisé")} htmlFor={`${prefixe}-domaine`}>
            <Input id={`${prefixe}-domaine`} name="domaine" icon="alternate_email" defaultValue={p.sso.domaine} />
          </Field>
          <LigneBascule
            id={`${prefixe}-scim`}
            titre={t("Provisionnement SCIM 2.0")}
            detail={t("Dernière synchronisation :{derniereSynchro}", { derniereSynchro: p.sso.derniereSynchro })}
            defaultChecked={p.sso.scim}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon="network_ping"
            className="self-start"
            onClick={() => toast({ title: "Liaison SSO opérationnelle", description: `${modeSso === "herite" ? "Azure AD Groupe" : p.sso.fournisseur} · assertion reçue pour @${p.sso.domaine}.` })}
          >
            {t("Tester la liaison")}
          </Button>
        </fieldset>

        <fieldset className={BLOC}>
          <TitreBloc icone="shield_lock" titre={t("Isolation des données")} aide={t("Cloisonnement entre entités et secret bancaire (périmètre de visibilité).")} />
          <LigneBascule
            id={`${prefixe}-cloisonnement`}
            titre={t("Cloisonnement strict")}
            detail={t("Les utilisateurs des autres entités ne voient aucune donnée nominative.")}
            defaultChecked={p.isolation.cloisonnementStrict}
          />
          <LigneBascule
            id={`${prefixe}-consolidation`}
            titre={t("Remontée vers la consolidation")}
            detail={t("Indicateurs agrégés transmis au cockpit Groupe.")}
            defaultChecked={p.isolation.remonteeConsolidation}
          />
          <LigneBascule id={`${prefixe}-cle`} titre={t("Clé de chiffrement dédiée (BYOK)")} detail={t("Clé maîtresse propre à l'entité, stockée en HSM.")} defaultChecked={p.isolation.cleDediee} />
          <Field label={t("Résidence des données")} htmlFor={`${prefixe}-residence`}>
            <Select id={`${prefixe}-residence`} name="residence" defaultValue={p.isolation.residence} options={RESIDENCES} />
          </Field>
        </fieldset>
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-space-sm border-t border-outline-variant/40 pt-space-md sm:flex-row sm:items-center">
        <p className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-primary-container">gavel</span>
          {t("Toute modification est journalisée (piste d'audit BCEAO) et exige une double validation.")}
        </p>
        <div className="flex shrink-0 items-center justify-end gap-space-sm">
          <Button type="button" variant="ghost" onClick={annuler}>
            {t("Annuler")}
          </Button>
          <Button type="submit" icon="save">
            {t("Enregistrer")}
          </Button>
        </div>
      </div>
    </form>
  );
}

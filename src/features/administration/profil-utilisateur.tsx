"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CompteUtilisateur, DroitsModule, HabilitationModule, ReferentielsAdministration } from "@/types/administration";
import { ChampsAcces, useAcces } from "./affectation-utilisateur";
import { AssistanceCompteApi, EncadreSuspension, ZoneSensibleApi } from "./compte-api";
import { type ActiviteUtilisateur, lireActivite } from "./actions";
import { LIBELLES_JOURNAL } from "./journal/libelles-journal";
import { useT } from "@/i18n/client";

export type Onglet = "acces" | "securite" | "activite";
const ONGLETS: { id: Onglet; libelle: string; icone: string }[] = [
  { id: "acces", libelle: "Accès", icone: "badge" },
  { id: "securite", libelle: "Sécurité", icone: "shield_lock" },
  { id: "activite", libelle: "Activité", icone: "history" },
];
const DROITS: { cle: keyof DroitsModule; libelle: string }[] = [
  { cle: "lecture", libelle: "Lecture" },
  { cle: "contribution", libelle: "Contribution" },
  { cle: "validation", libelle: "Validation" },
  { cle: "admin", libelle: "Admin" },
];
const STATUTS: Record<string, string> = {
  actif: "bg-success-tint text-success",
  invite: "bg-surface-container-high text-on-surface",
  suspendu: "bg-surface-container-high text-on-surface-variant",
};
const H2 = "text-body-lg font-semibold text-on-surface";
const BOUTON = "flex h-11 items-center gap-2 rounded-lg px-space-md text-label-md font-semibold transition-colors disabled:opacity-60";

/** Tiroir d’un compte : identité en tête, puis onglets Accès, Sécurité et Activité. */
export function ProfilUtilisateur({
  compte,
  referentiels,
  ongletInitial = "acces",
  onFermer,
}: {
  compte: CompteUtilisateur;
  referentiels?: ReferentielsAdministration;
  ongletInitial?: Onglet;
  onFermer: () => void;
}) {
  const t = useT();
  const [onglet, setOnglet] = useState<Onglet>(ongletInitial);
  const acces = useAcces();
  const { profil, api } = compte;
  const nom = `${compte.prenom} ${compte.nom}`.trim();
  const formId = `acces-${compte.id}`;
  // Suspendu : droits en lecture seule jusqu’à la réactivation (l’API garde les affectations).
  const suspendu = Boolean(api?.suspension);
  const responsable = api ? referentiels?.utilisateurs?.find((u) => u.id === api.managerId)?.libelle : undefined;

  // Tiroir modal : Échap ferme, la page dessous ne défile plus.
  useEffect(() => {
    const clavier = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    const debordement = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", clavier);
    return () => {
      document.body.style.overflow = debordement;
      window.removeEventListener("keydown", clavier);
    };
  }, [onFermer]);

  // L’API ne donne ni dernière connexion ni MFA des autres comptes : on montre ce qu’elle fournit.
  const reperes = api
    ? [
        { libelle: "Membre depuis", valeur: profil.membreDepuis },
        { libelle: "Affectations", valeur: profil.conformite },
        { libelle: "Responsable", valeur: responsable ?? t("Aucun") },
      ]
    : [
        { libelle: "Dernière connexion", valeur: compte.derniereConnexion.libelle },
        { libelle: "Second facteur", valeur: compte.mfa.libelle },
        { libelle: "Membre depuis", valeur: profil.membreDepuis },
      ];

  return createPortal(
    <div className="fixed inset-0 z-60">
      <div aria-hidden onClick={onFermer} className="absolute inset-0 bg-ink/50" />
      <aside role="dialog" aria-modal="true" aria-label={t("Profil de {nom}", { nom })} className="absolute inset-y-0 right-0 flex w-full max-w-[600px] flex-col bg-surface-container-lowest shadow-modal">
        <header className="flex flex-col gap-space-md border-b border-line px-space-xl pt-space-lg">
          <div className="flex items-start gap-space-md">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-cercle bg-primary-container text-headline-sm font-semibold text-on-primary">{compte.initiales}</div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-space-sm">
                <h2 className="text-headline-sm font-semibold text-on-surface">{nom}</h2>
                <span className={cn("inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-caption font-semibold", STATUTS[compte.statut.code])}>
                  {compte.statut.code === "actif" && <span className="material-symbols-outlined text-icon-sm">check_circle</span>}
                  {t(compte.statut.libelle)}
                </span>
                {api?.moi && <span className="rounded-lg bg-secondary-fixed px-2 py-0.5 text-caption font-semibold text-on-secondary-fixed-variant">{t("Vous")}</span>}
              </div>
              <p className="truncate text-body-sm text-on-surface-variant">{compte.email}</p>
              <p className="text-body-sm text-on-surface-variant">
                {t(compte.rolePrincipal)}
                {profil.perimetre.entite && ` · ${t(profil.perimetre.entite)}`}
                {profil.perimetre.portee && profil.perimetre.portee !== profil.perimetre.entite && ` (${t(profil.perimetre.portee)})`}
              </p>
            </div>
            <button
              type="button"
              aria-label={t("Fermer le volet")}
              onClick={onFermer}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-icon-lg">close</span>
            </button>
          </div>

          {suspendu && <EncadreSuspension compte={compte} />}

          <dl className="grid grid-cols-3 gap-space-sm">
            {reperes.map((r) => (
              <div key={r.libelle} className="min-w-0 rounded-lg bg-surface-container-low px-space-sm py-2">
                <dt className="text-caption text-on-surface-variant">{t(r.libelle)}</dt>
                <dd className="truncate text-label-md font-semibold text-on-surface">{t(r.valeur)}</dd>
              </div>
            ))}
          </dl>

          <div role="tablist" aria-label={t("Sections du profil")} className="-mb-px flex gap-1">
            {ONGLETS.map((o) => (
              <button
                key={o.id}
                type="button"
                role="tab"
                id={`onglet-${o.id}`}
                aria-selected={onglet === o.id}
                aria-controls={`panneau-${o.id}`}
                onClick={() => setOnglet(o.id)}
                className={cn(
                  "flex h-11 items-center gap-1.5 border-b-2 px-space-md text-label-md transition-colors",
                  onglet === o.id ? "border-primary-container font-semibold text-primary-container" : "border-transparent font-medium text-on-surface-variant hover:text-on-surface",
                )}
              >
                <span className="material-symbols-outlined text-icon-md">{o.icone}</span>
                {t(o.libelle)}
              </button>
            ))}
          </div>
        </header>

        <div role="tabpanel" id={`panneau-${onglet}`} aria-labelledby={`onglet-${onglet}`} className="flex flex-1 flex-col gap-space-lg overflow-y-auto px-space-xl py-space-lg">
          {onglet === "acces" && (
            <>
              {api && referentiels && !suspendu && <ChampsAcces compte={{ ...compte, api }} referentiels={referentiels} formId={formId} acces={acces} />}
              {suspendu && (
                <p className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">
                  {t("Lecture seule pendant la suspension : réactivez la personne pour modifier ses droits.")}
                </p>
              )}
              <DroitsEffectifs modules={profil.perimetre.modules} />
              {profil.mandats.length > 0 && (
                <section className="flex flex-col gap-space-sm">
                  <h2 className={H2}>{t("Autres affectations")}</h2>
                  <ul className="flex flex-col gap-1">
                    {profil.mandats.map((m) => (
                      <li key={`${m.entite}-${m.portee}`} className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-low px-space-sm py-2 text-body-sm">
                        <span className="font-medium text-on-surface">{t(m.entite)}</span>
                        <span className="text-on-surface-variant">
                          {t(m.portee)}
                          {m.droits.map((d) => ` · ${t(d.libelle)}`).join("")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
          {onglet === "securite" && <OngletSecurite compte={compte} />}
          {onglet === "activite" && <OngletActivite compte={compte} />}
        </div>

        {onglet === "acces" && api && referentiels && !suspendu && (
          <footer className="flex items-center gap-space-sm border-t border-line bg-surface-container-lowest px-space-xl py-space-md">
            <span className="flex-1 text-caption text-on-surface-variant">{t("Modification tracée au journal d’audit.")}</span>
            <button type="reset" form={formId} className={cn(BOUTON, "border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container")}>
              {t("Annuler")}
            </button>
            <button type="submit" form={formId} disabled={acces.enCours} className={cn(BOUTON, "bg-primary-container text-on-primary hover:bg-primary")}>
              <span className="material-symbols-outlined text-icon-md">save</span>
              {acces.enCours ? t("Enregistrement…") : t("Enregistrer")}
            </button>
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  );
}

/** Droits effectifs, déduits du rôle : on change le rôle, pas des cases une à une. */
function DroitsEffectifs({ modules }: { modules: HabilitationModule[] }) {
  const t = useT();
  return (
    <section className="flex flex-col gap-space-sm">
      <div className="flex items-baseline justify-between gap-space-sm">
        <h2 className="text-body-lg font-semibold text-on-surface">{t("Droits effectifs")}</h2>
        <span className="text-caption text-on-surface-variant">{t("Hérités du rôle")}</span>
      </div>
      {modules.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-body-sm">
            <thead>
              <tr className="text-caption text-on-surface-variant">
                <th scope="col" className="px-space-sm py-2 text-left font-medium">
                  {t("Module")}
                </th>
                {DROITS.map((d) => (
                  <th key={d.cle} scope="col" className="px-1 py-2 text-center font-medium">
                    {t(d.libelle)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m.module} className="border-t border-line">
                  <th scope="row" className="px-space-sm py-2.5 text-left font-medium text-on-surface">
                    {t(m.module)}
                  </th>
                  {DROITS.map((d) => (
                    <td key={d.cle} className="px-1 py-2.5 text-center">
                      {m.droits[d.cle] ? (
                        <span role="img" aria-label={t("{droit} : accordé", { droit: t(d.libelle) })} className="material-symbols-outlined text-icon-md font-semibold text-secondary">
                          check
                        </span>
                      ) : (
                        <span role="img" aria-label={t("{droit} : non accordé", { droit: t(d.libelle) })} className="material-symbols-outlined text-icon-sm text-outline-variant">
                          remove
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">{t("Aucun droit : attribuez un rôle à cette personne.")}</p>
      )}
      <p className="flex items-start gap-1.5 text-caption text-on-surface-variant">
        <span className="material-symbols-outlined text-icon-sm text-secondary">info</span>
        {t("Pour changer ces droits, choisissez un autre rôle, ou modifiez le rôle dans Rôles et permissions.")}
      </p>
    </section>
  );
}

function OngletSecurite({ compte }: { compte: CompteUtilisateur }) {
  const t = useT();
  const toast = useToast();
  const [revoquees, setRevoquees] = useState<string[]>([]);
  const { api } = compte;
  const sessions = compte.profil.sessions.filter((s) => !revoquees.includes(s.id));
  return (
    <>
      <section className="flex flex-col gap-space-sm">
        <h2 className={H2}>{t("Sessions actives")}</h2>
        {api ? (
          <p className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">
            {api.moi
              ? t("Vos propres sessions et votre second facteur se gèrent depuis votre profil.")
              : api.suspension
                ? t("Compte suspendu : ses sessions ont été fermées et toute nouvelle connexion est refusée.")
                : t("Les sessions des autres comptes ne sont pas consultables. Pour couper tous les accès d’un coup, utilisez « Fermer toutes les sessions » ci-dessous.")}
          </p>
        ) : sessions.length ? (
          sessions.map((s) => (
            <div key={s.id} className="flex items-center gap-space-sm rounded-lg bg-surface-container-low px-space-md py-space-sm">
              <span className="material-symbols-outlined text-icon-lg text-on-surface-variant">{s.icone}</span>
              <div className="min-w-0 flex-1">
                <p className="text-label-md font-semibold text-on-surface">{s.appareil}</p>
                <p className="text-caption text-on-surface-variant">{s.detail}</p>
              </div>
              {s.enCours ? (
                <span className="rounded-lg bg-secondary-fixed px-2 py-0.5 text-caption font-semibold text-on-secondary-fixed-variant">{t("En cours")}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setRevoquees((r) => [...r, s.id]);
                    toast({ title: t("Session révoquée"), description: s.appareil });
                  }}
                  className="h-9 rounded-lg border border-outline-variant bg-surface-container-lowest px-space-sm text-label-sm font-semibold text-error transition-colors hover:bg-error-container"
                >
                  {t("Révoquer")}
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">{t("Aucune session active sur ce compte.")}</p>
        )}
      </section>
      {api && !api.moi && (
        <>
          {!api.suspension && <AssistanceCompteApi compte={compte} />}
          <ZoneSensibleApi compte={compte} api={api} />
        </>
      )}
    </>
  );
}

const iconeAction = (action: string, refuse: boolean) => {
  if (refuse) return "block";
  const famille = action.split(".")[0];
  if (famille === "auth" || famille === "session") return "login";
  if (famille === "user" || famille === "users" || famille === "role" || famille === "roles") return "manage_accounts";
  return "task_alt";
};

function OngletActivite({ compte }: { compte: CompteUtilisateur }) {
  const t = useT();
  const [activite, setActivite] = useState<ActiviteUtilisateur | null>(null);
  const [, lire] = useTransition();
  const id = compte.api ? compte.id : "";
  useEffect(() => {
    if (id) lire(async () => setActivite(await lireActivite(id)));
  }, [id]);
  const entrees = activite?.entrees ?? [];
  return (
    <section className="flex flex-col gap-1">
      <div className="mb-space-sm flex items-baseline justify-between gap-space-sm">
        <h2 className={H2}>{t("Activité récente")}</h2>
        <Link href="/administration/journal" className="text-label-sm font-semibold text-secondary hover:underline">
          {t("Voir le journal complet")}
        </Link>
      </div>
      {!compte.api && <p className="text-body-sm text-on-surface-variant">{t("Disponible avec les données réelles de l’organisation.")}</p>}
      {compte.api && !activite && <p className="text-body-sm text-on-surface-variant">{t("Lecture du journal…")}</p>}
      {activite?.erreur && <p className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">{t(activite.erreur)}</p>}
      {activite && !activite.erreur && !entrees.length && <p className="text-body-sm text-on-surface-variant">{t("Aucune action récente au journal.")}</p>}
      {entrees.map((e) => (
        <div key={e.seq} className="flex gap-space-sm border-t border-line py-2.5">
          <span className={cn("material-symbols-outlined mt-0.5 text-icon-md", e.refuse ? "text-error" : "text-secondary")}>{iconeAction(e.action, e.refuse)}</span>
          <div className="min-w-0 flex-1">
            <p className="text-body-sm text-on-surface">
              {LIBELLES_JOURNAL[e.action] ? t(LIBELLES_JOURNAL[e.action]) : e.action}
              {e.reference && <span className="text-on-surface-variant"> · {e.reference}</span>}
            </p>
            <p className="text-caption text-on-surface-variant tabular">
              {new Date(e.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
              {e.acteur && e.acteur !== `${compte.prenom} ${compte.nom}`.trim() && ` · ${t("par {acteur}", { acteur: e.acteur })}`}
            </p>
          </div>
        </div>
      ))}
      {activite?.partiel && <p className="pt-space-sm text-caption text-on-surface-variant">{t("Seules les 500 dernières entrées du journal ont été parcourues.")}</p>}
    </section>
  );
}

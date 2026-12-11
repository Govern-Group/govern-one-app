"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Button, Icon, Modal, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useMenuDeroulant } from "./use-menu-deroulant";
import { useT } from "@/i18n/client";
import { CADRE } from "@/i18n/en/cadre";

export type EntreeMenu = { href: string; label: string; icon: string; description?: string };

type Props = {
  prenom: string;
  nom: string;
  initiales: string;
  fonction: string;
  email: string;
  role: string;
  entite: string;
  /** Groupes d'entrées du menu (séparés par un filet). */
  entrees: EntreeMenu[][];
  /** Affichage du nom à côté de l'avatar : dès 1024 px (défaut), dès 1536 px, ou jamais. */
  nomVisible?: "lg" | "2xl" | "jamais";
  /** Pastille « accréditation eIDAS » à côté du nom. */
  verifie?: boolean;
  /** Déconnexion réelle (session de l’API) ; sinon notification de démonstration. */
  deconnexionReelle?: boolean;
};

/** Bloc utilisateur de la barre du haut, ouvrant un menu de compte au clic. */
export function MenuUtilisateur({ prenom, nom, initiales, fonction, email, role, entite, entrees, nomVisible = "lg", verifie, deconnexionReelle }: Props) {
  const { ouvert, setOuvert, conteneur, surToucheMenu } = useMenuDeroulant();
  const menuId = useId();
  const toast = useToast();
  const t = useT(CADRE);
  const [confirmation, setConfirmation] = useState(false);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);

  function deconnecter() {
    if (deconnexionReelle) {
      setDeconnexionEnCours(true);
      // /deconnexion est un Route Handler (efface le cookie de session) : navigation complète voulue.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/deconnexion");
      return;
    }
    setConfirmation(false);
    toast({ title: t("Déconnexion simulée"), description: t("Aucune authentification réelle dans cette démonstration."), tone: "warning" });
  }

  const entree =
    "flex w-full items-center gap-space-md rounded-lg px-space-md py-space-sm text-left text-body-sm text-on-surface transition-colors hover:bg-surface-container-low focus:bg-surface-container-low focus:outline-hidden";

  return (
    <div ref={conteneur} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-label={t("Compte de {nom}", { nom: `${prenom} ${nom}` })}
        aria-expanded={ouvert}
        aria-controls={menuId}
        onClick={() => setOuvert((o) => !o)}
        className={cn("flex items-center gap-space-sm rounded-lg py-1 pr-1 pl-1 transition-colors hover:bg-surface-container-low", ouvert && "bg-surface-container-low")}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary shadow-xs">
          <Icon name="person" className="text-on-primary" />
        </span>
        <span className={cn("hidden flex-col text-left leading-tight", nomVisible === "lg" && "lg:flex", nomVisible === "2xl" && "2xl:flex")}>
          <span className="flex items-center gap-1">
            <span className="text-label-sm font-semibold text-on-surface">
              {prenom} {nom}
            </span>
            {verifie && <Icon name="verified" size="xs" className="text-primary" title={t("Accréditation eIDAS active")} />}
          </span>
          <span className="max-w-42.5 truncate text-mini text-on-surface-variant">{fonction}</span>
        </span>
        {nomVisible !== "jamais" && <Icon name="expand_more" size="sm" className={cn("text-on-surface-variant transition-transform", ouvert && "rotate-180")} />}
      </button>

      {ouvert && (
        <div
          id={menuId}
          role="menu"
          aria-label={t("Menu du compte")}
          onKeyDown={surToucheMenu}
          className="absolute top-full right-0 z-50 mt-space-sm w-80 rounded-xl border border-line bg-surface-container-lowest shadow-popover"
        >
          <div className="flex items-center gap-space-md border-b border-line px-space-lg py-space-md">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-label-md font-semibold text-on-primary">{initiales}</span>
            <div className="min-w-0">
              <p className="truncate text-label-md text-on-surface">
                {prenom} {nom}
              </p>
              <p className="truncate text-body-sm text-on-surface-variant">{email}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <span className="rounded bg-primary-container px-1.5 py-0.5 text-tiny font-semibold text-on-primary">{role}</span>
                <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">{entite}</span>
              </div>
            </div>
          </div>
          {entrees.map((groupe, i) => (
            <div key={i} className="border-b border-line p-space-xs">
              {groupe.map((e) => (
                <Link key={e.href} href={e.href} role="menuitem" className={entree} onClick={() => setOuvert(false)}>
                  <Icon name={e.icon} className="text-on-surface-variant" />
                  <span className="min-w-0">
                    <span className="block font-medium">{e.label}</span>
                    {e.description && <span className="block truncate text-mini text-on-surface-variant">{e.description}</span>}
                  </span>
                </Link>
              ))}
            </div>
          ))}
          <div className="p-space-xs">
            <button
              type="button"
              role="menuitem"
              className={entree}
              onClick={() => {
                setOuvert(false);
                toast({ title: t("Support réglementaire"), description: t("Votre correspondant Govern One vous recontactera sous 4 h ouvrées."), tone: "info" });
              }}
            >
              <Icon name="help_outline" className="text-on-surface-variant" />
              <span className="font-medium">{t("Aide & support")}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={cn(entree, "text-danger hover:bg-danger-tint focus:bg-danger-tint")}
              onClick={() => {
                setOuvert(false);
                setConfirmation(true);
              }}
            >
              <Icon name="logout" />
              <span className="font-medium">{t("Se déconnecter")}</span>
            </button>
          </div>
        </div>
      )}

      <Modal
        open={confirmation}
        onClose={() => !deconnexionEnCours && setConfirmation(false)}
        title="Se déconnecter ?"
        className="max-w-md"
        footer={
          <>
            <Button variant="secondary" type="button" disabled={deconnexionEnCours} onClick={() => setConfirmation(false)}>
              {t("Annuler")}
            </Button>
            <Button variant="danger" type="button" icon="logout" disabled={deconnexionEnCours} onClick={deconnecter}>
              {deconnexionEnCours ? t("Déconnexion…") : t("Se déconnecter")}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-space-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-tint text-danger">
            <Icon name="logout" />
          </span>
          <div className="flex min-w-0 flex-col gap-space-xs">
            <p className="text-body-md text-on-surface">{t("Vous allez fermer votre session sur cet appareil.")}</p>
            <p className="text-body-sm text-on-surface-variant">{t("Vos autres sessions restent ouvertes. Pour revenir, il faudra vous reconnecter.")}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

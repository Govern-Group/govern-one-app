"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";

type Entree = { href: string; label: string; icon: string; description?: string };

const ENTREES: Entree[][] = [
  [
    { href: "/profil", label: "Mon profil", icon: "account_circle", description: "Identité, rôles et habilitations" },
    { href: "/profil#securite", label: "Sécurité du compte", icon: "shield_lock", description: "MFA, sessions, certificat eIDAS" },
    { href: "/profil#preferences", label: "Préférences", icon: "tune", description: "Langue, notifications, affichage" },
  ],
  [
    { href: "/actions", label: "Mes actions", icon: "task_alt" },
    { href: "/administration/utilisateurs", label: "Administration", icon: "settings" },
  ],
];

type Props = {
  prenom: string;
  nom: string;
  initiales: string;
  fonction: string;
  email: string;
  role: string;
  entite: string;
};

/** Bloc utilisateur de la barre du haut, ouvrant un menu de compte au clic. */
export function MenuUtilisateur({ prenom, nom, initiales, fonction, email, role, entite }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const conteneur = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const toast = useToast();

  // Ferme le menu au changement de page.
  const [cheminPrecedent, setCheminPrecedent] = useState(pathname);
  if (cheminPrecedent !== pathname) {
    setCheminPrecedent(pathname);
    setOuvert(false);
  }

  // Ferme au clic extérieur et sur Échap ; place le focus sur la première entrée à l'ouverture.
  useEffect(() => {
    if (!ouvert) return;
    const surClic = (e: MouseEvent) => {
      if (!conteneur.current?.contains(e.target as Node)) setOuvert(false);
    };
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOuvert(false);
    };
    document.addEventListener("mousedown", surClic);
    document.addEventListener("keydown", surTouche);
    conteneur.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("mousedown", surClic);
      document.removeEventListener("keydown", surTouche);
    };
  }, [ouvert]);

  /** Navigation au clavier entre les entrées (flèches haut/bas). */
  const surToucheMenu = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(conteneur.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  const entree = "flex w-full items-center gap-space-md rounded-lg px-space-md py-space-sm text-left text-body-sm text-on-surface transition-colors hover:bg-surface-container-low focus:bg-surface-container-low focus:outline-hidden";

  return (
    <div ref={conteneur} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-controls={menuId}
        onClick={() => setOuvert((o) => !o)}
        className={cn("flex items-center gap-space-sm rounded-lg py-1 pr-1 pl-1 transition-colors hover:bg-surface-container-low", ouvert && "bg-surface-container-low")}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary shadow-xs">
          <Icon name="person" className="text-on-primary" />
        </span>
        <span className="hidden flex-col text-left leading-tight lg:flex">
          <span className="flex items-center gap-1">
            <span className="text-label-sm font-semibold text-on-surface">
              {prenom} {nom}
            </span>
            <Icon name="verified" size="xs" className="text-primary" title="Accréditation eIDAS active" />
          </span>
          <span className="max-w-42.5 truncate text-mini text-on-surface-variant">{fonction}</span>
        </span>
        <Icon name="expand_more" size="sm" className={cn("text-on-surface-variant transition-transform", ouvert && "rotate-180")} />
      </button>

      {ouvert && (
        <div
          id={menuId}
          role="menu"
          aria-label="Menu du compte"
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
          {ENTREES.map((groupe, i) => (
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
                toast({ title: "Support réglementaire", description: "Votre correspondant Govern One vous recontactera sous 4 h ouvrées.", tone: "info" });
              }}
            >
              <Icon name="help_outline" className="text-on-surface-variant" />
              <span className="font-medium">Aide &amp; support</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={cn(entree, "text-danger hover:bg-danger-tint focus:bg-danger-tint")}
              onClick={() => {
                setOuvert(false);
                toast({ title: "Déconnexion simulée", description: "Aucune authentification réelle dans cette démonstration.", tone: "warning" });
              }}
            >
              <Icon name="logout" />
              <span className="font-medium">Se déconnecter</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

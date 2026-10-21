"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AccesDataroom, PasseportStartup } from "@/types/startup";

/** « Générer un lien éphémère » : copie le lien et confirme dans le bouton pendant 2,2 s. */
export function BoutonLienEphemere({ lien }: { lien: string }) {
  const [copie, setCopie] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  const copier = () => {
    navigator.clipboard?.writeText(lien).catch(() => {});
    setCopie(true);
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setCopie(false), 2200);
  };
  return (
    <button
      type="button"
      onClick={copier}
      className="inline-flex items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md py-space-sm text-label-md text-on-surface shadow-xs transition-all hover:bg-surface-container"
    >
      <Icon name={copie ? "check" : "link"} size="md" className="text-secondary" />
      <span aria-live="polite">{copie ? "Lien copié dans le presse-papier !" : "Générer un lien éphémère"}</span>
    </button>
  );
}

const ONGLETS = [
  { id: "passeport-officiel", libelle: "Passeport Officiel & Partage", icone: "verified_user" },
  { id: "memo-due-diligence", libelle: "Reporting Investisseur & Mémo Due Diligence", icone: "description", pastille: "PDF Ready" },
  { id: "partage-securise", libelle: "Paramètres de confidentialité & Filigrane", icone: "security" },
];

/** Barre d'onglets collante : chaque onglet amène à la section correspondante. */
export function OngletsPasseport({ horodatage }: { horodatage: string }) {
  const [actif, setActif] = useState(ONGLETS[0].id);
  const aller = (id: string) => {
    setActif(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <section className="sticky top-16 z-30 w-full bg-surface-container-lowest shadow-xs">
      <div className="mx-auto flex max-w-content-md items-center justify-between px-space-3xl">
        <div role="tablist" aria-label="Sections du passeport" className="flex gap-space-md overflow-x-auto">
          {ONGLETS.map((o) => {
            const estActif = o.id === actif;
            return (
              <button
                key={o.id}
                type="button"
                role="tab"
                aria-selected={estActif}
                onClick={() => aller(o.id)}
                className={cn(
                  "inline-flex items-center gap-space-xs px-space-sm py-space-md text-label-md transition-colors",
                  estActif ? "rounded-t-lg bg-surface-container-low font-semibold text-primary" : "text-on-surface-variant hover:text-primary",
                )}
              >
                <Icon name={o.icone} size="lg" className={cn(estActif && "text-secondary")} />
                <span>{o.libelle}</span>
                {estActif && <span className="h-2 w-2 rounded-full bg-secondary" />}
                {o.pastille && <span className="rounded bg-surface-container px-1.5 py-0.5 text-caption text-on-surface-variant">{o.pastille}</span>}
              </button>
            );
          })}
        </div>
        <div className="hidden items-center gap-space-sm text-caption text-on-surface-variant xl:flex">
          <span>Horodatage SHA-256 :</span>
          <code className="rounded bg-surface-container px-2 py-0.5 font-mono text-primary">{horodatage}</code>
        </div>
      </div>
    </section>
  );
}

const CHAMP =
  "h-input w-full rounded-lg border border-surface-container-highest bg-surface-container-lowest text-body-md text-on-surface shadow-xs focus:ring-2 focus:ring-primary focus:outline-hidden";

/** Formulaire « Nouveau Partage Sécurisé ». */
export function PartageSecurise({ partage }: { partage: PasseportStartup["partage"] }) {
  const toast = useToast();
  const [lienDirect, setLienDirect] = useState(true);
  const [contrepartie, setContrepartie] = useState(partage.contreparties[0]);
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    toast({
      title: "Invitation chiffrée envoyée",
      description: `${donnees.get("email")} (${contrepartie}) • ${donnees.get("duree")} • validation OTP requise.`,
    });
  };
  return (
    <div id="partage-securise" className="scroll-mt-32 rounded-xl bg-surface-container-lowest p-space-2xl shadow-md">
      <div className="flex items-center justify-between border-b border-surface-container-high pb-space-md">
        <div className="flex items-center gap-space-xs">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
            <Icon name="person_add" size="lg" />
          </div>
          <h3 className="text-headline-sm text-primary">Nouveau Partage Sécurisé</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-caption text-on-surface-variant">Lien direct</span>
          <button
            type="button"
            role="switch"
            aria-checked={lienDirect}
            aria-label="Activer ou désactiver l'accès direct"
            onClick={() => setLienDirect((v) => !v)}
            className={cn("relative h-5 w-10 rounded-full p-0.5 transition-colors focus:outline-hidden", lienDirect ? "bg-secondary" : "bg-outline")}
          >
            <div className={cn("h-4 w-4 rounded-full bg-surface-container-lowest transition-transform", lienDirect ? "translate-x-5" : "translate-x-0.5")} />
          </button>
        </div>
      </div>
      <form onSubmit={envoyer} className="mt-space-lg space-y-space-md">
        <div>
          <label htmlFor="partage-email" className="mb-1 block text-label-sm font-semibold text-primary">
            Adresse e-mail du fonds ou de l&apos;analyste
          </label>
          <div className="relative">
            <Icon name="mail" size="md" className="absolute top-2.5 left-3 text-outline" />
            <input
              id="partage-email"
              name="email"
              type="email"
              required
              placeholder="ex: investment-team@partech.vc"
              defaultValue={partage.emailParDefaut}
              className={cn(CHAMP, "pr-space-md pl-9")}
            />
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-label-sm font-semibold text-primary">Type de contrepartie</span>
          <div role="radiogroup" aria-label="Type de contrepartie" className="flex flex-wrap gap-1.5">
            {partage.contreparties.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === contrepartie}
                onClick={() => setContrepartie(c)}
                className={cn(
                  "rounded px-space-sm py-1 text-caption transition-colors",
                  c === contrepartie ? "bg-primary font-semibold text-on-primary" : "bg-surface-container-low font-medium text-on-surface hover:bg-surface-container",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="partage-duree" className="mb-1 block text-label-sm font-semibold text-primary">
            Durée de validité de l&apos;accès
          </label>
          <select id="partage-duree" name="duree" className={cn(CHAMP, "px-space-md")}>
            {partage.durees.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <fieldset className="rounded-lg bg-surface-container-low p-space-md">
          <legend className="sr-only">Périmètre et pièces autorisées</legend>
          <span className="mb-space-xs block text-label-sm font-semibold text-primary">Périmètre et pièces autorisées</span>
          <div className="space-y-space-xs">
            {partage.perimetre.map((p) => (
              <label
                key={p.libelle}
                className={cn("flex items-center gap-space-xs text-body-sm", p.masque ? "cursor-not-allowed text-outline" : "cursor-pointer text-on-surface")}
              >
                <input
                  type="checkbox"
                  name="perimetre"
                  value={p.libelle}
                  defaultChecked={p.coche}
                  disabled={p.masque}
                  className={cn("rounded border-outline accent-primary", p.masque && "opacity-50")}
                />
                <span>{p.libelle}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex items-center justify-between pt-1 text-caption text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <Icon name="water_drop" size="sm" className="text-secondary" />
            Filigrane dynamique avec e-mail
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="sms" size="sm" className="text-secondary" />
            Validation OTP obligatoire
          </span>
        </div>
        <button
          type="submit"
          className="flex h-10 w-full items-center justify-center gap-space-xs rounded-lg bg-primary text-label-md font-semibold text-on-primary shadow-xs transition-all hover:bg-primary-container"
        >
          <Icon name="send" size="md" />
          <span>Envoyer l&apos;invitation chiffrée</span>
        </button>
      </form>
    </div>
  );
}

const ECHEANCES: Record<AccesDataroom["echeanceTon"], string> = {
  secondary: "bg-secondary-container text-on-secondary-container",
  neutral: "bg-surface-container-highest text-on-surface",
  danger: "bg-error-container text-on-error-container",
};

/** Liste des accès dataroom : révocation, prolongation et modification simulées. */
export function AccesDataroomListe({ acces: initial }: { acces: AccesDataroom[] }) {
  const toast = useToast();
  const [acces, setAcces] = useState(initial);
  const agir = (a: AccesDataroom, type: AccesDataroom["actions"][number]["type"]) => {
    if (type === "revoquer") {
      setAcces((l) => l.filter((x) => x.id !== a.id));
      toast({ title: `Accès révoqué : ${a.organisation}`, description: "Le lien et les téléchargements filigranés sont désactivés.", tone: "warning" });
    } else if (type === "prolonger") {
      setAcces((l) => l.map((x) => (x.id === a.id ? { ...x, echeance: "Expire dans 42 jours", echeanceTon: "secondary" } : x)));
      toast({ title: `Accès prolongé de 30 jours : ${a.organisation}` });
    } else {
      toast({ title: `Paramètres d'accès : ${a.organisation}`, description: `Périmètre actuel : ${a.perimetre}`, tone: "info" });
    }
  };
  return (
    <div className="rounded-xl bg-surface-container-lowest p-space-2xl shadow-md">
      <div className="mb-space-md flex items-center justify-between">
        <div>
          <h3 className="text-headline-sm text-primary">Accès Dataroom en Cours</h3>
          <p className="text-caption text-on-surface-variant">{acces.length} organisations actives sous accord NDA</p>
        </div>
        <span className="rounded-full bg-secondary-container px-2 py-0.5 text-caption font-semibold text-on-secondary-container">{acces.length} Actifs</span>
      </div>
      <div className="space-y-space-md">
        {acces.map((a) => (
          <div key={a.id} className="flex flex-col gap-2 rounded-lg bg-surface-container-low p-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-label-sm font-bold",
                    a.avatarTon === "primary" ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-primary",
                  )}
                >
                  {a.initiales}
                </div>
                <div>
                  <h4 className="text-label-md font-semibold text-primary">{a.organisation}</h4>
                  <p className="text-caption text-on-surface-variant">{a.description}</p>
                </div>
              </div>
              <span className={cn("rounded px-2 py-0.5 text-caption font-semibold tabular", ECHEANCES[a.echeanceTon])}>{a.echeance}</span>
            </div>
            <div className="flex items-center justify-between border-t border-surface-container-highest pt-1 text-caption">
              <span className="text-on-surface-variant">Accès: {a.perimetre}</span>
              <div className="flex items-center gap-space-md">
                {a.actions.map((act) => (
                  <button
                    key={act.libelle}
                    type="button"
                    onClick={() => agir(a, act.type)}
                    className={cn("hover:underline", act.type === "revoquer" ? "text-error" : "text-secondary", act.gras ? "font-semibold" : "font-medium")}
                  >
                    {act.libelle}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

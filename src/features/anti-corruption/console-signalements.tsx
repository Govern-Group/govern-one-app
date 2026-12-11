"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { FiltreSignalement, JalonEnquete, MessageSignalement, Signalement } from "@/types/anti-corruption";
import { useT } from "@/i18n/client";

/** Canal de signalement externe du Groupe Atlantique. */
const CANAL_EXTERNE = "/externe/signalement/groupe-atlantique";

const FILTRES: { valeur: FiltreSignalement; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous" },
  { valeur: "instruction", libelle: "En instruction" },
  { valeur: "arbitrage", libelle: "En arbitrage" },
  { valeur: "cloture", libelle: "Clôturés" },
];

const ANONYMAT = {
  fort: "bg-secondary-fixed text-on-secondary-fixed",
  neutre: "bg-surface-container-high text-on-surface-variant",
} as const;

const PASTILLE = {
  haute: "px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-caption text-caption font-bold",
  neutre: "px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-caption text-caption font-semibold",
  cloture: "px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-caption text-caption font-bold",
} as const;

const BOUTON_SECONDAIRE =
  "h-8 px-space-md rounded bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm font-medium transition-colors flex items-center gap-1.5 shadow-xs";

const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

function horodatageCourant() {
  const d = new Date();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()} à ${hh}:${mm} UTC`;
}

function CarteDossier({ signalement, selectionne, onSelect }: { signalement: Signalement; selectionne: boolean; onSelect: () => void }) {
  const t = useT();
  const cloture = signalement.filtre === "cloture";
  return (
    <div role="listitem">
      <button
        type="button"
        aria-pressed={selectionne}
        onClick={onSelect}
        className={cn(
          "block w-full text-left bg-surface-container-lowest rounded-lg p-space-md shadow-xs cursor-pointer",
          selectionne
            ? "bg-linear-to-r from-surface-container-high/60 to-surface-container-lowest transition-all"
            : cloture
              ? "opacity-80 hover:opacity-100 transition-opacity"
              : "hover:bg-surface-container-low transition-colors",
        )}
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <span className={cn("font-label-md text-label-md font-bold font-mono tabular", selectionne ? "text-primary" : cloture ? "text-on-surface-variant" : "text-on-surface")}>
              {signalement.id}
            </span>
            <span className={cn("px-1.5 py-0.5 rounded font-caption text-caption font-semibold", ANONYMAT[signalement.anonymat.ton])}>{t(signalement.anonymat.libelle)}</span>
          </div>
          <span className={PASTILLE[signalement.pastille.ton]}>{t(signalement.pastille.libelle)}</span>
        </div>
        <p className={cn("font-label-sm text-label-sm text-on-surface line-clamp-1 mb-1", cloture ? "font-medium" : "font-semibold")}>{t(signalement.titre)}</p>
        {cloture ? (
          <div className="flex items-center justify-between font-caption text-caption text-on-surface-variant">
            <span>{signalement.typologie}</span>
            <span>{signalement.cloture}</span>
          </div>
        ) : (
          <>
            <div className={cn("flex items-center gap-2 font-caption text-caption text-on-surface-variant", signalement.alerteDelai ? "mb-3" : "mb-2")}>
              <span>{signalement.typologie}</span>
              <span className="text-outline">·</span>
              <span>{t("Reçu le {recuLe}", { recuLe: signalement.recuLe })}</span>
            </div>
            {signalement.alerteDelai ? (
              <div className="flex items-center justify-between p-2 rounded bg-tertiary-fixed/30 text-on-tertiary-container">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-icon-sm text-error">timer</span>
                  <span className="font-caption text-caption font-bold">{t(signalement.alerteDelai.libelle)}</span>
                </div>
                <span className="font-caption text-caption text-error font-semibold">{signalement.alerteDelai.restant}</span>
              </div>
            ) : (
              <div className="flex items-center justify-between text-on-surface-variant font-caption text-caption">
                <span>{signalement.statut}</span>
                <span className="font-medium">J-{signalement.joursRestants} restants</span>
              </div>
            )}
          </>
        )}
      </button>
    </div>
  );
}

function Message({ message }: { message: MessageSignalement }) {
  const t = useT();
  if (message.auteur === "rcci") {
    return (
      <div className="flex flex-col max-w-5/6 self-end space-y-1 items-end">
        <div className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
          <span>{message.horodatage}</span>
          <span>·</span>
          <span className="font-bold text-primary">{message.nomAuteur}</span>
        </div>
        <div className="p-space-md rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm shadow-xs">
          <p>{t(message.texte)}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col max-w-5/6 self-start space-y-1">
      <div className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
        <span className="font-bold text-primary">{message.nomAuteur}</span>
        <span>·</span>
        <span>{message.horodatage}</span>
      </div>
      <div className="p-space-md rounded-lg bg-surface-container text-on-surface font-body-sm text-body-sm shadow-xs space-y-2">
        <p>{t(message.texte)}</p>
        {message.pieceJointe && (
          <div className="flex items-center gap-2 p-2 rounded bg-surface-container-lowest text-primary font-caption text-caption">
            <span className="material-symbols-outlined text-icon-sm text-secondary">{message.pieceJointe.icone}</span>
            <span className="font-semibold">{message.pieceJointe.nom}</span>
            <span className="text-outline">{message.pieceJointe.detail}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Jalon({ jalon, numero }: { jalon: JalonEnquete; numero: number }) {
  const t = useT();
  if (jalon.etat === "en-cours") {
    return (
      <div className="relative flex items-start gap-space-md">
        <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-primary-container text-secondary-fixed flex items-center justify-center animate-pulse shadow-xs">
          <span className="material-symbols-outlined text-icon-xs">autorenew</span>
        </div>
        <div className="flex flex-col space-y-1 bg-surface-container-low p-space-md rounded-lg w-full">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm font-bold text-primary">{t(jalon.titre)}</span>
            <span className="px-2 py-0.5 rounded bg-primary text-secondary-fixed font-caption text-caption font-bold">{t("En cours")}</span>
          </div>
          <span className="font-caption text-caption text-on-surface-variant">{jalon.horodatage}</span>
          <p className="font-body-sm text-body-sm text-on-surface">{t(jalon.description)}</p>
        </div>
      </div>
    );
  }
  const avenir = jalon.etat === "a-venir";
  return (
    <div className={cn("relative flex items-start gap-space-md", avenir && "opacity-70")}>
      {avenir ? (
        <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-surface-container-high text-outline flex items-center justify-center font-caption text-mini">{numero}</div>
      ) : (
        <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center font-bold text-small shadow-xs">✓</div>
      )}
      <div className="flex flex-col space-y-0.5">
        <div className="flex items-center gap-2">
          <span className={cn("font-label-sm text-label-sm text-on-surface", avenir ? "font-medium" : "font-semibold")}>{t(jalon.titre)}</span>
          <span className={cn("font-caption text-caption", avenir ? "text-outline" : "text-on-surface-variant")}>{jalon.horodatage}</span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{t(jalon.description)}</p>
      </div>
    </div>
  );
}

type Props = { signalements: Signalement[]; selectionInitiale: string; derniereSynchro: string; referent: string };

/** Vue d'investigation : liste filtrable des saisines et dossier sélectionné (fil chiffré, chronologie). */
export function ConsoleSignalementsVue({ signalements, selectionInitiale, derniereSynchro, referent }: Props) {
  const t = useT();
  const toast = useToast();
  const [filtre, setFiltre] = useState<FiltreSignalement>("tous");
  const [recherche, setRecherche] = useState("");
  const [selectionId, setSelectionId] = useState(selectionInitiale);
  const [ajouts, setAjouts] = useState<Record<string, MessageSignalement[]>>({});
  const [brouillon, setBrouillon] = useState("");
  const fil = useRef<HTMLDivElement>(null);

  const compteurs = useMemo(() => {
    const c: Record<FiltreSignalement, number> = { tous: signalements.length, instruction: 0, arbitrage: 0, cloture: 0 };
    for (const s of signalements) c[s.filtre] += 1;
    return c;
  }, [signalements]);

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return signalements.filter(
      (s) => (filtre === "tous" || s.filtre === filtre) && (!q || [s.id, s.titre, s.typologie, s.anonymat.libelle, s.detail.typologie].some((v) => v.toLowerCase().includes(q))),
    );
  }, [signalements, filtre, recherche]);

  const dossier = signalements.find((s) => s.id === selectionId) ?? signalements[0];
  const messages = [...dossier.detail.messages, ...(ajouts[dossier.id] ?? [])];
  const jalons = dossier.detail.jalons;
  const executes = jalons.filter((j) => j.etat !== "a-venir").length;

  function envoyer() {
    const texte = brouillon.trim();
    if (!texte) {
      toast({ title: t("Message vide"), description: t("Rédigez un message avant l'envoi chiffré."), tone: "warning" });
      return;
    }
    const message: MessageSignalement = { id: `local-${Date.now()}`, auteur: "rcci", nomAuteur: referent, horodatage: horodatageCourant(), texte };
    setAjouts((a) => ({ ...a, [dossier.id]: [...(a[dossier.id] ?? []), message] }));
    setBrouillon("");
    toast({ title: t("Message chiffré envoyé"), description: t("Signature PGP apposée · {id} ({idAnonyme}).", { id: dossier.id, idAnonyme: dossier.detail.idAnonyme }) });
    requestAnimationFrame(() => fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: "smooth" }));
  }

  function action(titre: string, description: string, tone: "success" | "info" | "warning" = "success") {
    toast({ title: titre, description, tone });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
      <div className="lg:col-span-5 flex flex-col gap-space-xl">
        <div className="bg-surface-container-lowest rounded-lg p-space-xl shadow-xs flex flex-col space-y-space-sm">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md font-semibold text-primary">{t("Saisines & Dossiers en cours")}</span>
            <span className="font-caption text-caption text-on-surface-variant">{t("Dernière synchro horodatée : {derniereSynchro}", { derniereSynchro })}</span>
          </div>
          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={t("Filtrer par statut")}>
            {FILTRES.map((f) => (
              <button
                key={f.valeur}
                type="button"
                aria-pressed={filtre === f.valeur}
                onClick={() => setFiltre(f.valeur)}
                className={cn(
                  "px-2.5 py-1 rounded font-caption text-caption",
                  filtre === f.valeur ? "bg-primary-container text-on-primary font-semibold" : "bg-surface-container text-on-surface-variant hover:text-on-surface font-medium",
                )}
              >
                {t(f.libelle)} ({compteurs[f.valeur]})
              </button>
            ))}
          </div>
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-outline text-icon-sm">filter_list</span>
            <input
              aria-label={t("Rechercher un dossier")}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full h-8 pl-8 pr-3 bg-surface-container-low rounded text-body-sm font-body-sm text-on-surface placeholder:text-outline focus:outline-hidden focus:bg-surface-container-lowest"
              placeholder={t("Rechercher par référence, typologie, soumissionnaire...")}
              type="text"
            />
          </div>
        </div>
        <div className="flex flex-col space-y-space-sm" role="list">
          {visibles.map((s) => (
            <CarteDossier key={s.id} signalement={s} selectionne={s.id === dossier.id} onSelect={() => setSelectionId(s.id)} />
          ))}
          {visibles.length === 0 && (
            <div className="bg-surface-container-lowest rounded-lg p-space-md shadow-xs font-body-sm text-body-sm text-on-surface-variant text-center">
              {t("Aucun dossier ne correspond à ces critères.")}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col gap-space-xl">
        <div className="bg-surface-container-lowest rounded-lg p-space-xl shadow-xs flex flex-col space-y-space-md">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary font-mono text-label-sm font-bold tabular">{dossier.id}</span>
                <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-caption text-caption font-bold uppercase">{dossier.detail.statutDossier}</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
                <span className="material-symbols-outlined text-icon-sm text-secondary">verified</span>
                <span>
                  {t("Horodatage SHA-256 certifié :")} <code>{dossier.detail.hash}</code>
                </span>
              </div>
            </div>
            <h2 className="font-headline-sm text-headline-sm text-primary font-semibold">{t(dossier.titre)}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-body-sm text-body-sm">
              <div className="bg-surface-container-low p-2 rounded">
                <span className="block text-outline font-caption text-caption uppercase">{t("Date de dépôt")}</span>
                <span className="font-semibold text-on-surface">{dossier.detail.dateDepot}</span>
              </div>
              <div className="bg-surface-container-low p-2 rounded">
                <span className="block text-outline font-caption text-caption uppercase">{t("Canal sécurisé")}</span>
                {dossier.detail.canalExterne ? (
                  <Link href={CANAL_EXTERNE} className="font-semibold text-on-surface hover:text-primary hover:underline">
                    {dossier.detail.canal}
                  </Link>
                ) : (
                  <span className="font-semibold text-on-surface">{dossier.detail.canal}</span>
                )}
              </div>
              <div className="bg-surface-container-low p-2 rounded">
                <span className="block text-outline font-caption text-caption uppercase">{t("Typologie")}</span>
                <span className="font-semibold text-on-surface">{dossier.detail.typologie}</span>
              </div>
              <div className="bg-surface-container-low p-2 rounded">
                <span className="block text-outline font-caption text-caption uppercase">{t("Exposition")}</span>
                <span className={cn("font-semibold", dossier.detail.exposition.critique ? "text-error" : "text-on-surface")}>{t(dossier.detail.exposition.libelle)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2 flex-wrap">
            <button
              onClick={() => action(`Dossier ${dossier.id} qualifié`, "Qualification consignée au registre WORM.")}
              className="h-8 px-space-md rounded bg-primary-container text-on-primary hover:bg-primary font-label-sm text-label-sm font-medium transition-colors flex items-center gap-1.5 shadow-xs"
              type="button"
            >
              <span className="material-symbols-outlined text-icon-sm">assignment_turned_in</span>
              <span>{t("Qualifier le dossier")}</span>
            </button>
            <button onClick={() => action("Auditeur interne mandaté", `Lettre de mission confidentielle émise pour ${dossier.id}.`)} className={BOUTON_SECONDAIRE} type="button">
              <span className="material-symbols-outlined text-icon-sm">group_add</span>
              <span>{t("Mandater un auditeur interne")}</span>
            </button>
            <button onClick={() => action("Comité d'Audit notifié", `Notification chiffrée envoyée au président du Comité d'Audit (${dossier.id}).`)} className={BOUTON_SECONDAIRE} type="button">
              <span className="material-symbols-outlined text-icon-sm">notification_important</span>
              <span>{t("Notifier le Comité d'Audit")}</span>
            </button>
            <button
              onClick={() => action(`Clôture de ${dossier.id}`, "Rapport de clôture à finaliser et à sceller avant archivage.", "info")}
              className="h-8 px-space-md rounded bg-surface-container text-error hover:bg-surface-container-high font-label-sm text-label-sm font-medium transition-colors flex items-center gap-1.5 shadow-xs ml-auto"
              type="button"
            >
              <span className="material-symbols-outlined text-icon-sm">check_circle</span>
              <span>{t("Clôturer avec rapport")}</span>
            </button>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg p-space-xl shadow-xs flex flex-col space-y-space-md">
          <div className="flex items-center justify-between pb-2 bg-surface-container-low -mx-space-xl -mt-space-xl p-space-md rounded-t-lg">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-icon-lg">shield</span>
              <span className="font-label-sm text-label-sm font-bold text-primary">{t("Fil de discussion chiffré de bout en bout")}</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-primary-container text-secondary-fixed font-mono font-caption text-caption font-bold">
              {t("ID Anonyme : {idAnonyme}", { idAnonyme: dossier.detail.idAnonyme })}
            </span>
          </div>
          <div ref={fil} className="flex flex-col space-y-space-md pt-2 max-h-95 overflow-y-auto pr-1">
            {messages.map((m) => (
              <Message key={m.id} message={m} />
            ))}
          </div>
          <div className="pt-2 flex flex-col space-y-2">
            <div className="relative">
              <textarea
                aria-label={t("Message au lanceur d'alerte")}
                value={brouillon}
                onChange={(e) => setBrouillon(e.target.value)}
                className="w-full p-space-md rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-hidden focus:bg-surface-container-lowest shadow-inner resize-none"
                placeholder={t("Rédiger un message chiffré au lanceur d'alerte (Signature PGP automatique)...")}
                rows={3}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
                <span className="material-symbols-outlined text-icon-sm">lock</span>
                <span>
                  {t("Clé publique réceptrice :")} <code>{dossier.detail.clePublique}</code>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => action("Pièce scellée prête", "Sélectionnez le document à chiffrer et à joindre au fil.", "info")}
                  className="h-8 px-3 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm font-medium transition-colors"
                  type="button"
                >
                  {t("Joindre pièce scellée")}
                </button>
                <button
                  onClick={envoyer}
                  className="h-8 px-space-md rounded bg-primary-container text-on-primary hover:bg-primary font-label-sm text-label-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
                  type="button"
                >
                  <span className="material-symbols-outlined text-icon-sm">send</span>
                  <span>{t("Envoyer avec signature PGP")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-lg p-space-xl shadow-xs flex flex-col space-y-space-md">
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-icon-lg">timeline</span>
              <h3 className="font-label-md text-label-md font-bold text-primary">{t("Chronologie de l'enquête contradictoire & Piste d'audit WORM")}</h3>
            </div>
            <span className="font-caption text-caption text-on-surface-variant">{t("Jalons légaux : {executes}/{length} exécutés", { executes, length: jalons.length })}</span>
          </div>
          <div className="relative pl-6 space-y-space-lg before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
            {jalons.map((j, i) => (
              <Jalon key={j.titre} jalon={j} numero={i + 1} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

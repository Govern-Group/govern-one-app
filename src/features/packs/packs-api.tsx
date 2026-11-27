"use client";

import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { Badge, type BadgeTone, Button, EmptyState, Field, Icon, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import type { ObligationReelle, PackReel, PacksReels } from "@/lib/api/packs-reels";
import { cn } from "@/lib/cn";
import { activerPack, desactiverPack, lierObligation, type EtatPack } from "./actions-pack";

type Operation = (e: EtatPack, f: FormData) => Promise<EtatPack>;

const CARTE = "rounded bg-surface-container-lowest p-space-xl shadow-outline";
const LIBELLES_OBJET: Record<string, string> = { risk: "Risques", action: "Actions", evidence: "Preuves" };

function Erreur({ etat }: { etat: EtatPack }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Bouton qui ouvre une modale contenant un formulaire d’action serveur (champs conservés si l’API refuse). */
function Modale({
  id,
  declencheur,
  titre,
  description,
  operation,
  toast: titreToast,
  envoyer,
  children,
}: {
  id: string;
  declencheur: (ouvrir: () => void) => ReactNode;
  titre: string;
  description: string;
  operation: Operation;
  toast: string;
  envoyer: string;
  children: ReactNode;
}) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatPack, FormData>(async (precedent, form) => {
    const suivant = await operation(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: titreToast, description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return (
    <>
      {declencheur(() => setOuvert(true))}
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={titre}
        description={description}
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Fermer
            </Button>
            <Button type="submit" form={id} disabled={enCours}>
              {enCours ? "Envoi…" : envoyer}
            </Button>
          </>
        }
      >
        <form id={id} key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          {children}
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

/** Catalogue des packs publiés : version applicable, versions à venir, activation par entité. */
export function CataloguePacksApi({ donnees }: { donnees: PacksReels }) {
  return (
    <section aria-label="Packs publiés" className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-3">
      {donnees.packs.length === 0 ? (
        <div className="md:col-span-2 xl:col-span-3">
          <EmptyState icon="library_books" title="Aucun pack publié" description="Aucun pack réglementaire n’est encore publié pour votre organisation." />
        </div>
      ) : (
        donnees.packs.map((p) => <CartePack key={p.cle} pack={p} />)
      )}
    </section>
  );
}

function CartePack({ pack: p }: { pack: PackReel }) {
  const actif = p.actifPour.length > 0;
  return (
    <article className={cn(CARTE, "flex flex-col gap-space-md")}>
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex flex-wrap gap-1">
          <Badge tone="primary" mono>
            {p.cle}
          </Badge>
          <Badge tone="outline">{p.juridiction}</Badge>
          {p.maturite === "beta" && <Badge tone="warning">Bêta</Badge>}
        </div>
        <Badge tone={actif ? "success" : "muted"} icon={actif ? "check_circle" : undefined}>
          {actif ? "Activé" : "Non activé"}
        </Badge>
      </div>
      <div>
        <h2 className="text-label-md font-semibold text-on-surface">{p.titre}</h2>
        <p className="mt-1 text-caption text-on-surface-variant">{p.perimetre}</p>
      </div>
      <dl className="grid grid-cols-2 gap-space-sm rounded bg-surface-container-low p-space-sm text-caption">
        <div>
          <dt className="text-on-surface-variant">Version applicable</dt>
          <dd className="font-mono font-semibold text-on-surface tabular">v{p.versionApplicable}</dd>
        </div>
        <div>
          <dt className="text-on-surface-variant">Versions à venir</dt>
          <dd className="font-semibold text-on-surface">{p.aVenir.length ? p.aVenir.map((v) => `v${v.version}${v.date ? ` le ${v.date}` : ""}`).join(", ") : "Aucune"}</dd>
        </div>
      </dl>
      <p className="text-caption text-on-surface-variant">
        <Icon name="corporate_fare" size="xs" className="mr-1 align-middle" />
        {actif
          ? `Activé pour : ${p.actifPour.map((e) => e.libelle).join(", ")}`
          : p.activables.length
            ? `${p.activables.length} entité(s) de votre périmètre relèvent de sa juridiction`
            : "Aucune entité de votre périmètre ne relève de sa juridiction"}
      </p>
      <div className="mt-auto flex flex-wrap gap-space-sm">
        {p.activables.length > 0 && <Activer pack={p} />}
        {actif && <Desactiver pack={p} />}
      </div>
    </article>
  );
}

function Activer({ pack: p }: { pack: PackReel }) {
  return (
    <Modale
      id={`activer-${p.cle}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" icon="power_settings_new" onClick={ouvrir}>
          {p.actifPour.length ? "Étendre à d’autres entités" : "Activer"}
        </Button>
      )}
      titre={`Activer ${p.cle}`}
      description="Les obligations de la version en vigueur s’appliqueront aux entités choisies ; seules les entités de la juridiction du pack sont proposées."
      operation={activerPack}
      toast="Activation du pack"
      envoyer="Activer"
    >
      <input type="hidden" name="pack" value={p.cle} />
      <fieldset className="flex flex-col gap-space-xs">
        <legend className="mb-space-xs text-label-md font-semibold text-on-surface">Entités</legend>
        {p.activables.map((e, k) => (
          <label key={e.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
            <input type="checkbox" name="entityIds" value={e.id} defaultChecked={k === 0} /> {e.libelle}
          </label>
        ))}
      </fieldset>
    </Modale>
  );
}

function Desactiver({ pack: p }: { pack: PackReel }) {
  return (
    <Modale
      id={`desactiver-${p.cle}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" variant="ghost" icon="block" onClick={ouvrir}>
          Désactiver
        </Button>
      )}
      titre={`Désactiver ${p.cle}`}
      description="Les obligations du pack cessent de s’appliquer ; les liens et l’historique sont conservés."
      operation={desactiverPack}
      toast="Désactivation du pack"
      envoyer="Désactiver"
    >
      <input type="hidden" name="pack" value={p.cle} />
      <Field label="Motif" required htmlFor={`motif-${p.cle}`} hint="20 caractères au moins.">
        <Textarea id={`motif-${p.cle}`} name="reason" rows={2} required minLength={20} />
      </Field>
    </Modale>
  );
}

/** Obligations applicables à la date du jour (packs activés), avec leurs objets reliés. */
export function ObligationsApi({ donnees }: { donnees: PacksReels }) {
  const [recherche, setRecherche] = useState("");
  const [pack, setPack] = useState("");
  const q = recherche.trim().toLowerCase();
  const packs = [...new Set(donnees.obligations.map((o) => o.pack).filter(Boolean))];
  const visibles = donnees.obligations.filter((o) => (!pack || o.pack === pack) && (!q || [o.reference, o.titre, o.description, o.cle].some((t) => t.toLowerCase().includes(q))));
  return (
    <section className={CARTE}>
      <div className="mb-space-md flex flex-col justify-between gap-space-sm md:flex-row md:items-end">
        <div>
          <h2 className="text-headline-sm font-semibold text-primary">Obligations applicables</h2>
          <p className="text-caption text-on-surface-variant">
            Version de chaque pack activé en vigueur au <span className="tabular">{donnees.date}</span> • lecture seule ; reliez-y vos risques, actions et preuves.
          </p>
        </div>
        {donnees.obligations.length > 0 && (
          <div className="flex flex-wrap gap-space-sm">
            {packs.length > 1 && (
              <Select aria-label="Pack" value={pack} onChange={(e) => setPack(e.target.value)} options={[{ value: "", label: "Tous les packs" }, ...packs.map((p) => ({ value: p, label: p }))]} />
            )}
            <Input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher une obligation…" aria-label="Rechercher une obligation" className="sm:w-72" />
          </div>
        )}
      </div>
      {donnees.obligations.length === 0 ? (
        <p className="rounded bg-surface-container-low p-space-lg text-center text-body-sm text-on-surface-variant">Aucune obligation applicable : activez un pack pour une de vos entités.</p>
      ) : visibles.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">Aucune obligation ne correspond à la recherche.</p>
      ) : (
        <ul className="divide-y divide-outline-variant/30">
          {visibles.map((o) => (
            <LigneObligation key={`${o.cle}-${o.entityId}`} o={o} donnees={donnees} />
          ))}
        </ul>
      )}
    </section>
  );
}

const CRITICITE: Record<string, { libelle: string; ton: BadgeTone }> = {
  critical: { libelle: "Critique", ton: "danger" },
  high: { libelle: "Élevée", ton: "danger-soft" },
  medium: { libelle: "Moyenne", ton: "warning" },
  low: { libelle: "Faible", ton: "muted" },
};

const FREQUENCE: Record<string, string> = {
  once: "Ponctuelle",
  continuous: "Permanente",
  daily: "Quotidienne",
  monthly: "Mensuelle",
  quarterly: "Trimestrielle",
  semiannual: "Semestrielle",
  annual: "Annuelle",
};

function LigneObligation({ o, donnees }: { o: ObligationReelle; donnees: PacksReels }) {
  const crit = CRITICITE[o.criticite];
  return (
    <li className="flex flex-col gap-space-xs py-space-md">
      <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="text-label-md font-semibold text-on-surface">
            {o.reference && o.reference !== o.titre && <span className="mr-2 font-mono text-primary-container">{o.reference}</span>}
            {o.titre || o.cle}
          </p>
          {o.description && <p className="mt-0.5 text-body-sm text-on-surface-variant">{o.description}</p>}
          <div className="mt-1 flex flex-wrap gap-1">
            {crit && <Badge tone={crit.ton}>{crit.libelle}</Badge>}
            {o.frequence && <Badge tone="muted">{FREQUENCE[o.frequence] ?? o.frequence}</Badge>}
            {o.pack && (
              <Badge tone="outline" mono>
                {o.pack}
                {o.version && ` v${o.version}`}
              </Badge>
            )}
            {o.politiqueAttendue && <Badge tone="warning">Politique attendue</Badge>}
          </div>
        </div>
        <Relier o={o} donnees={donnees} />
      </div>
      <dl className="grid grid-cols-1 gap-x-space-lg gap-y-1 text-caption sm:grid-cols-2">
        {o.acteur && (
          <div>
            <dt className="inline text-on-surface-variant">Porteur : </dt>
            <dd className="inline text-on-surface">{o.acteur}</dd>
          </div>
        )}
        {o.entites.length > 0 && (
          <div>
            <dt className="inline text-on-surface-variant">Entités : </dt>
            <dd className="inline text-on-surface">{o.entites.map((e) => e.libelle).join(", ")}</dd>
          </div>
        )}
        {o.preuvesAttendues.length > 0 && (
          <div>
            <dt className="inline text-on-surface-variant">Preuves attendues : </dt>
            <dd className="inline text-on-surface">{o.preuvesAttendues.join(" ; ")}</dd>
          </div>
        )}
        {o.controlesTypes.length > 0 && (
          <div>
            <dt className="inline text-on-surface-variant">Contrôles types : </dt>
            <dd className="inline text-on-surface">{o.controlesTypes.join(" ; ")}</dd>
          </div>
        )}
        {o.source && (
          <div className="sm:col-span-2">
            <dt className="inline text-on-surface-variant">Source : </dt>
            <dd className="inline text-on-surface">
              {o.source.url ? (
                <a href={o.source.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {o.source.titre}
                </a>
              ) : (
                o.source.titre
              )}
              {o.source.reference && <span className="text-on-surface-variant"> ({o.source.reference})</span>}
            </dd>
          </div>
        )}
      </dl>
      <div className="flex flex-wrap items-center gap-1 text-caption">
        <span className="text-on-surface-variant">Reliée à :</span>
        {o.liens.length ? (
          o.liens.map((l) => (
            <span key={`${l.type}:${l.id}`} className="rounded bg-surface-container px-2 py-0.5 text-on-surface">
              {l.libelle}
            </span>
          ))
        ) : (
          <span className="text-on-surface-variant italic">aucun objet</span>
        )}
      </div>
    </li>
  );
}

function Relier({ o, donnees }: { o: ObligationReelle; donnees: PacksReels }) {
  const [operation, setOperation] = useState<"lier" | "retirer">("lier");
  const entite = o.entityId || donnees.entites[0]?.id || "";
  return (
    <Modale
      id={`oblig-${o.cle}-${entite}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" variant="secondary" icon="link" onClick={ouvrir}>
          Relier
        </Button>
      )}
      titre={`Relier à ${o.reference || o.cle}`}
      description="Un risque, une action ou une preuve qui répond à cette obligation. Le retrait d’un lien est motivé et tracé."
      operation={lierObligation}
      toast="Obligation"
      envoyer={operation === "lier" ? "Relier" : "Retirer le lien"}
    >
      <input type="hidden" name="obligation" value={o.cle} />
      <input type="hidden" name="operation" value={operation} />
      {o.entityId ? (
        <input type="hidden" name="entityId" value={o.entityId} />
      ) : (
        <Field label="Entité" required htmlFor={`oblig-ent-${o.cle}`}>
          <Select id={`oblig-ent-${o.cle}`} name="entityId" defaultValue={entite} options={donnees.entites.map((e) => ({ value: e.id, label: e.libelle }))} />
        </Field>
      )}
      {o.liens.length > 0 && (
        <div className="flex gap-space-sm">
          <Button type="button" size="sm" variant={operation === "lier" ? "primary" : "ghost"} onClick={() => setOperation("lier")}>
            Ajouter un lien
          </Button>
          <Button type="button" size="sm" variant={operation === "retirer" ? "primary" : "ghost"} onClick={() => setOperation("retirer")}>
            Retirer un lien
          </Button>
        </div>
      )}
      {operation === "lier" ? (
        <Field label="Objet" required htmlFor={`oblig-objet-${o.cle}`}>
          <select
            id={`oblig-objet-${o.cle}`}
            name="objet"
            required
            defaultValue=""
            className="h-10 w-full rounded-lg bg-surface px-space-md text-body-sm text-on-surface focus:outline-hidden focus:ring-1 focus:ring-primary-container"
          >
            <option value="">Choisir…</option>
            {(["risk", "action", "evidence"] as const).map((t) => (
              <optgroup key={t} label={LIBELLES_OBJET[t]}>
                {donnees.objets
                  .filter((x) => x.type === t)
                  .map((x) => (
                    <option key={`${x.type}:${x.id}`} value={`${x.type}:${x.id}`}>
                      {x.libelle}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
      ) : (
        <>
          <Field label="Lien à retirer" required htmlFor={`oblig-retrait-${o.cle}`}>
            <Select id={`oblig-retrait-${o.cle}`} name="objet" options={o.liens.map((l) => ({ value: `${l.type}:${l.id}`, label: l.libelle }))} />
          </Field>
          <Field label="Motif" required htmlFor={`oblig-motif-${o.cle}`} hint="20 caractères au moins.">
            <Textarea id={`oblig-motif-${o.cle}`} name="reason" rows={2} required minLength={20} />
          </Field>
        </>
      )}
    </Modale>
  );
}

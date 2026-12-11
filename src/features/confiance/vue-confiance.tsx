"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { Badge, Button, Field, Input, Textarea } from "@/components/ui";
import { type Brut, dateHeure, jour, liste, objet, premier, texte } from "@/lib/api/brut";
import { demanderDocuments, type EtatDemande, lienDocument } from "./actions-confiance";
import { useT } from "@/i18n/client";

type DonneesTrust = { page: Brut; versions: Brut[]; documents: Brut[]; accord: Brut | null; localisation: Brut[]; version: string };

const STATUTS: Record<string, [string, "success" | "warning" | "neutral"]> = {
  available: ["Disponible", "success"],
  building: ["En construction", "warning"],
  roadmap: ["Feuille de route", "neutral"],
};
const SECTIONS: Record<string, string> = {
  hosting: "Hébergement",
  encryption: "Chiffrement",
  access: "Contrôle des accès",
  continuity: "Continuité d’activité",
  incidents: "Gestion des incidents",
  subprocessors: "Sous-traitants",
  certifications: "Certifications",
  privacy: "Protection des données",
  ai: "Intelligence artificielle",
};
const libSection = (k: string) => SECTIONS[k] ?? k.charAt(0).toUpperCase() + k.slice(1);
/** Texte localisé : chaîne, ou objet { fr, en }. */
const local = (v: unknown) => (typeof v === "string" ? v : texte(objet(v).fr) || texte(objet(v).en));

function Bloc({ titre, sous, children, id }: { titre: string; sous?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
      <header>
        <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
        {sous && <p className="text-body-sm text-on-surface-variant">{sous}</p>}
      </header>
      {children}
    </section>
  );
}
const Vide = ({ children }: { children: React.ReactNode }) => <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">{children}</p>;
const Erreur = ({ texte: t }: { texte?: string }) =>
  t ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {t}
    </p>
  ) : null;

/** Affirmations d’une section : liste d’objets { text, status, evidence } ou texte libre. */
function Affirmations({ valeur }: { valeur: unknown }) {
  const tr = useT();
  if (typeof valeur === "string") return <p className="whitespace-pre-wrap text-body-md">{valeur}</p>;
  const items = Array.isArray(valeur) ? valeur.map((x) => (typeof x === "string" ? { text: x } : objet(x))) : liste(objet(valeur).claims ?? objet(valeur).items);
  if (!items.length) return <Vide>{tr("Aucune affirmation publiée.")}</Vide>;
  return (
    <ul className="flex flex-col gap-space-sm">
      {items.map((a, i) => {
        const [l, t] = STATUTS[texte(a.status)] ?? ["", "neutral" as const];
        const preuve = objet(a.evidence);
        return (
          <li key={i} className="flex flex-wrap items-start justify-between gap-space-sm border-t border-outline-variant/40 pt-space-sm first:border-0 first:pt-0">
            <p className="max-w-3xl text-body-md">{local(a.text)}</p>
            <span className="flex items-center gap-space-xs">
              {l && <Badge tone={t}>{l}</Badge>}
              {texte(preuve.date) && <span className="text-caption text-on-surface-variant">{tr("Preuve du {jour}", { jour: jour(preuve.date) })}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------------------------------------------------------- Page sécurité publique */

export function TrustPublicVue({ donnees }: { donnees: DonneesTrust }) {
  const tr = useT();
  const { page, versions, documents, accord, localisation, version } = donnees;
  const sections = Object.entries(objet(page.sections));
  const numero = texte(page.version);
  return (
    <>
      <header className="flex flex-col gap-space-xs">
        <h1 className="font-headline-md text-headline-md text-on-surface">{tr("Sécurité et confiance")}</h1>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          {tr("Nos engagements de sécurité, la localisation des données et les documents mis à disposition des évaluateurs. Chaque affirmation est datée et appuyée par une preuve.")}
        </p>
        {numero ? (
          <p className="text-body-sm text-on-surface-variant">
            {tr("Version {numero}", { numero })}
            {texte(page.publishedAt) && tr(" publiée le {v1}", { v1: jour(page.publishedAt) })}
            {version && (
              <>
                {" · "}
                <Link href="/confiance" className="font-semibold text-primary underline-offset-2 hover:underline">
                  {tr("Voir la version en vigueur")}
                </Link>
              </>
            )}
          </p>
        ) : null}
      </header>

      {sections.length ? (
        sections.map(([cle, valeur]) => (
          <Bloc key={cle} titre={libSection(cle)}>
            <Affirmations valeur={valeur} />
          </Bloc>
        ))
      ) : (
        <Bloc titre={tr("Engagements de sécurité")}>
          <Vide>{tr("Aucune version de la page sécurité n’est encore publiée.")}</Vide>
        </Bloc>
      )}

      <Bloc titre={tr("Localisation des données")} sous={tr("Par pays activé, d’après l’avis d’un conseil local ; aucune règle juridique n’est affirmée par le produit.")}>
        {localisation.length ? (
          <ul className="flex flex-col gap-space-sm">
            {localisation.map((l, i) => (
              <li key={i} className="border-t border-outline-variant/40 pt-space-sm first:border-0 first:pt-0">
                <p className="font-semibold">{local(l.name) || texte(premier(l, "country", "code"))}</p>
                <p className="text-body-sm text-on-surface-variant">{local(premier(l, "statement", "text", "location")) || texte(l.statementFr)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Vide>{tr("Aucune localisation publiée pour l’instant.")}</Vide>
        )}
      </Bloc>

      <Bloc
        id="documents"
        titre={tr("Documents pour les évaluateurs")}
        sous={tr("Rapports et politiques partagés sous accord de confidentialité ; accès nominatif de 30 jours après acceptation de la demande.")}
      >
        <DemandeDocuments documents={documents} accord={accord} />
      </Bloc>

      {versions.length > 0 && (
        <Bloc titre={tr("Historique des versions")} sous={tr("Chaque version publiée est immuable.")}>
          <ul className="flex flex-col gap-space-xs text-body-sm">
            {versions.map((x, i) => {
              const n = texte(premier(x, "version", "v")) || String(i + 1);
              return (
                <li key={n} className="flex flex-wrap items-center gap-space-sm">
                  <Link href={`/confiance?v=${encodeURIComponent(n)}`} className="font-semibold text-primary underline-offset-2 hover:underline">
                    {tr("Version {n}", { n })}
                  </Link>
                  <span className="text-on-surface-variant">{jour(x.publishedAt)}</span>
                  {n === numero && <Badge tone="info">{tr("Affichée")}</Badge>}
                </li>
              );
            })}
          </ul>
        </Bloc>
      )}
    </>
  );
}

function DemandeDocuments({ documents, accord }: { documents: Brut[]; accord: Brut | null }) {
  const tr = useT();
  const [etat, agir, enCours] = useActionState<EtatDemande, FormData>(demanderDocuments, {});
  const partageables = documents.filter((d) => d.shareable !== false);
  if (etat.ok)
    return (
      <p className="rounded-lg bg-surface-container-low p-space-md text-body-md">
        {tr("Demande transmise. Si elle est acceptée, vous recevrez par courriel un lien nominatif valable 30 jours vers les documents demandés.")}
      </p>
    );
  if (!partageables.length) return <Vide>{tr("Aucun document n’est proposé pour l’instant.")}</Vide>;
  if (!accord) return <Vide>{tr("Les demandes de documents ouvriront dès la publication de l’accord de confidentialité.")}</Vide>;
  return (
    <form action={agir} className="flex flex-col gap-space-md">
      <input type="hidden" name="ndaVersion" value={texte(accord.version)} />
      <fieldset className="flex flex-col gap-space-xs">
        <legend className="mb-space-xs text-label-md text-on-surface">{tr("Documents demandés")}</legend>
        {partageables.map((d) => {
          const id = texte(d.id ?? d._id);
          return (
            <label key={id} className="flex items-center gap-space-sm text-body-md">
              <input type="checkbox" name="documentIds" value={id} /> {texte(d.title)}
            </label>
          );
        })}
      </fieldset>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        <Field label={tr("Nom")} htmlFor="tc-nom" required>
          <Input id="tc-nom" name="name" autoComplete="name" maxLength={200} required />
        </Field>
        <Field label={tr("Organisation")} htmlFor="tc-org" required>
          <Input id="tc-org" name="organization" autoComplete="organization" maxLength={200} required />
        </Field>
        <Field label={tr("Adresse e-mail professionnelle")} htmlFor="tc-mail" required>
          <Input id="tc-mail" name="email" type="email" autoComplete="email" required />
        </Field>
      </div>
      <Field label={tr("Motif de la demande")} htmlFor="tc-motif" required hint={tr("Contexte de l’évaluation (appel d’offres, due diligence…).")}>
        <Textarea id="tc-motif" name="reason" rows={3} minLength={20} maxLength={2000} required />
      </Field>
      <details className="rounded-lg bg-surface-container-low p-space-md text-body-sm">
        <summary className="cursor-pointer font-semibold">{tr("Accord de confidentialité (version {texte})", { texte: texte(accord.version) })}</summary>
        <p className="mt-space-sm whitespace-pre-wrap">{texte(accord.text)}</p>
      </details>
      <label className="flex items-start gap-space-sm text-body-sm">
        <input type="checkbox" name="acceptNda" required className="mt-1" /> {tr("J’ai lu et j’accepte l’accord de confidentialité en vigueur.")}
      </label>
      <Erreur texte={etat.erreur} />
      <Button type="submit" icon="send" disabled={enCours} className="self-start">
        {enCours ? tr("Envoi…") : tr("Demander les documents")}
      </Button>
    </form>
  );
}

/* ---------------------------------------------------------------- Espace de l’évaluateur */

export function AccesTrustVue({ token, acces }: { token: string; acces: Brut }) {
  const tr = useT();
  const documents = liste(premier(acces, "documents", "items", "granted"));
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string>();
  const telecharger = (id: string) =>
    demarrer(async () => {
      setErreur(undefined);
      const r = await lienDocument(token, id);
      if (r.url) window.location.assign(r.url);
      else setErreur(r.erreur);
    });
  return (
    <>
      <header className="flex flex-col gap-space-xs">
        <h1 className="font-headline-md text-headline-md text-on-surface">{tr("Vos documents")}</h1>
        <p className="text-body-md text-on-surface-variant">
          {tr("Accès nominatif")}
          {texte(premier(acces, "name", "evaluator")) && ` de ${texte(premier(acces, "name", "evaluator"))}`}
          {texte(premier(acces, "expiresAt", "until")) && tr(", valable jusqu’au {v1}", { v1: dateHeure(premier(acces, "expiresAt", "until")) })}
          {tr(". Chaque téléchargement est filigrané à votre nom et journalisé.")}
        </p>
      </header>
      <Bloc titre={tr("Documents accordés")} sous={tr("Chaque lien de téléchargement est valable 15 minutes.")}>
        {documents.length ? (
          <ul className="flex flex-col gap-space-sm">
            {documents.map((d) => {
              const id = texte(d.id ?? d._id ?? d.documentId);
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-space-sm first:border-0 first:pt-0">
                  <span className="text-body-md">{texte(premier(d, "title", "name")) || id}</span>
                  <Button variant="secondary" icon="download" disabled={enCours} onClick={() => telecharger(id)}>
                    {tr("Télécharger")}
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Vide>{tr("Aucun document accordé.")}</Vide>
        )}
        <Erreur texte={erreur} />
      </Bloc>
    </>
  );
}

/* ---------------------------------------------------------------- Vérification d’un document signé */

type Resultat = { resultat?: Brut; contenuJoint?: boolean; erreur?: string };

export function VerificationVue({ organisation, cles }: { organisation: string; cles: Brut[] }) {
  const tr = useT();
  const [res, setRes] = useState<Resultat | null>(null);
  const [enCours, demarrer] = useTransition();
  const verifier = (form: FormData) =>
    demarrer(async () => {
      try {
        const r = await fetch(`/verification/${encodeURIComponent(organisation)}/verifier`, { method: "POST", body: form });
        setRes((await r.json()) as Resultat);
      } catch {
        setRes({ erreur: "Vérification impossible : réessayez." });
      }
    });
  const r = res?.resultat;
  return (
    <>
      <header className="flex flex-col gap-space-xs">
        <h1 className="font-headline-md text-headline-md text-on-surface">{tr("Vérifier un document signé")}</h1>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          {tr(
            "Les rapports figés de Govern One sont signés (Ed25519). Déposez le manifeste de signature remis avec le document (fichier .signature.json) et, si vous l’avez, joignez le PDF : son empreinte est alors contrôlée aussi.",
          )}
        </p>
      </header>
      <Bloc titre={tr("Document à vérifier")}>
        <form action={verifier} className="flex flex-col gap-space-md">
          <Field label={tr("Fichier du manifeste")} htmlFor="vf-fichier-manifeste" hint={tr("Fichier .signature.json remis avec le document.")}>
            <input id="vf-fichier-manifeste" name="fichierManifeste" type="file" accept="application/json,.json" className="text-body-sm" />
          </Field>
          <Field label={tr("Ou manifeste collé")} htmlFor="vf-manifeste" hint={tr("JSON du manifeste, ou valeur base64 de l’en-tête X-Signature-Manifest.")}>
            <Textarea id="vf-manifeste" name="manifeste" rows={5} className="font-mono text-label-sm" />
          </Field>
          <Field label={tr("Document PDF (facultatif)")} htmlFor="vf-doc" hint={tr("25 Mo au plus ; il ne quitte Govern One qu’à des fins de contrôle de l’empreinte.")}>
            <input id="vf-doc" name="document" type="file" accept="application/pdf" className="text-body-sm" />
          </Field>
          <Button type="submit" icon="verified" disabled={enCours} className="self-start">
            {enCours ? tr("Vérification…") : tr("Vérifier")}
          </Button>
        </form>
        <Erreur texte={res?.erreur} />
        {r && (
          <div className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md text-body-md">
            {r.valid === true ? (
              <p className="flex flex-wrap items-center gap-space-sm">
                <Badge tone="success">{tr("Signature valide")}</Badge>
                {res?.contenuJoint ? tr("Le document joint correspond au manifeste signé.") : tr("Joignez le PDF pour contrôler aussi son contenu.")}
              </p>
            ) : (
              <p className="flex flex-wrap items-center gap-space-sm">
                <Badge tone="danger">{tr("Non valide")}</Badge> {texte(r.reason)}
              </p>
            )}
            {texte(premier(r, "keyId", "signedBy", "signedAt")) && (
              <p className="text-body-sm text-on-surface-variant">
                {texte(r.keyId) && tr("Clé {v1}", { v1: texte(r.keyId) })} {texte(r.signedAt) && tr("· signé le {v1}", { v1: dateHeure(r.signedAt) })}
              </p>
            )}
          </div>
        )}
      </Bloc>
      <Bloc titre={tr("Clés publiques de l’organisation")} sous={tr("Les clés retirées restent publiées pour vérifier les anciens documents.")}>
        {cles.length ? (
          <ul className="flex flex-col gap-space-sm">
            {cles.map((k) => (
              <li key={texte(k.keyId)} className="flex flex-col gap-space-xs border-t border-outline-variant/40 pt-space-sm first:border-0 first:pt-0">
                <p className="flex flex-wrap items-center gap-space-sm text-body-sm">
                  <span className="tabular font-semibold">{texte(k.keyId)}</span>
                  <Badge tone={texte(k.status) === "active" ? "success" : "neutral"}>{texte(k.status) === "active" ? tr("Active") : tr("Retirée")}</Badge>
                  <span className="text-on-surface-variant">
                    {tr("{texte} · créée le {jour}", { texte: texte(k.algorithm), jour: jour(k.createdAt) })}
                    {texte(k.retiredAt) && tr(" · retirée le {v1}", { v1: jour(k.retiredAt) })}
                  </span>
                </p>
                <pre className="overflow-x-auto rounded bg-surface-container p-space-sm text-label-sm">{texte(k.publicKeyPem)}</pre>
              </li>
            ))}
          </ul>
        ) : (
          <Vide>{tr("Aucune clé publiée pour cette organisation.")}</Vide>
        )}
      </Bloc>
    </>
  );
}

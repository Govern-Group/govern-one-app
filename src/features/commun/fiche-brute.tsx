import type { ReactNode } from "react";
import { type Brut, jour, objet } from "@/lib/api/brut";

/** Champs techniques jamais affichés. */
const MASQUES = new Set(["_id", "__v", "id", "tenantId", "tenant", "hash", "valuesHash", "clientId"]);

const DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/;

/** Libellés français des champs courants de l’API. */
const LIBELLES: Record<string, string> = {
  reference: "Référence",
  title: "Intitulé",
  name: "Nom",
  label: "Libellé",
  description: "Description",
  text: "Texte",
  body: "Texte",
  reason: "Motif",
  comment: "Commentaire",
  kind: "Nature",
  type: "Type",
  source: "Source",
  status: "Statut",
  severity: "Gravité",
  cause: "Cause",
  recommendation: "Recommandation",
  amount: "Montant",
  currency: "Devise",
  value: "Valeur",
  threshold: "Plafond",
  date: "Date",
  dueDate: "Échéance",
  startDate: "Début",
  endDate: "Fin",
  createdAt: "Créé le",
  updatedAt: "Modifié le",
  decidedAt: "Décidé le",
  confirmedAt: "Confirmé le",
  acceptedAt: "Accepté le",
  revokedAt: "Révoqué le",
  revoked: "Révocation",
  startsAt: "Prise d’effet",
  endsAt: "Fin d’effet",
  timezone: "Fuseau horaire",
  endCause: "Cause de fin",
  importedReference: "Référence importée",
  retestDueDate: "Re-test prévu le",
  entityId: "Entité",
  entityIds: "Entités",
  controlId: "Contrôle",
  testId: "Test",
  actionIds: "Actions liées",
  acts: "Actes délégués",
  delegatorId: "Délégant",
  delegateId: "Délégataire",
  parentId: "Délégation d’origine",
  chain: "Chaîne de délégation",
  history: "Historique",
  declarantId: "Déclarant",
  deciderId: "Décideur",
  decision: "Décision",
  outcome: "Décision",
  direction: "Sens",
  thirdParty: "Tiers",
  justification: "Justification",
  recipients: "Destinataires",
  excluded: "Exclus",
  policyId: "Politique",
  version: "Version",
  createdBy: "Créé par",
  authorId: "Auteur",
  ownerId: "Responsable",
  at: "Le",
  by: "Par",
  action: "Action",
};

/** Libellé français connu, sinon le nom du champ découpé (« retestDate » → « Retest date »). */
const libelle = (k: string) =>
  LIBELLES[k] ??
  k
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`)
    .replace(/^./, (c) => c.toUpperCase());

function valeur(v: unknown): ReactNode {
  if (v === null || v === undefined || v === "") return "–";
  if (typeof v === "boolean") return v ? "Oui" : "Non";
  if (typeof v === "string") return DATE.test(v) ? jour(v) : v;
  if (typeof v === "number") return <span className="tabular">{v}</span>;
  if (Array.isArray(v)) {
    if (!v.length) return "–";
    if (v.every((x) => typeof x !== "object" || x === null)) return v.map(String).join(", ");
    return (
      <ul className="flex flex-col gap-space-xs">
        {v.map((x, i) => (
          <li key={i} className="rounded bg-surface-container p-space-xs">
            <FicheBrute objet={objet(x)} compacte />
          </li>
        ))}
      </ul>
    );
  }
  return <FicheBrute objet={objet(v)} compacte />;
}

/**
 * Fiche lisible d’un objet de l’API dont la forme n’est pas décrite : un libellé et une valeur par champ,
 * dates au format jour, listes à plat, objets imbriqués en sous-fiche.
 */
export function FicheBrute({ objet: o, sauf = [], compacte = false }: { objet: Brut; sauf?: string[]; compacte?: boolean }) {
  const champs = Object.entries(o).filter(([k]) => !MASQUES.has(k) && !sauf.includes(k));
  if (!champs.length) return <span className="text-on-surface-variant">–</span>;
  return (
    <dl
      className={
        compacte ? "grid grid-cols-[minmax(0,10rem)_1fr] gap-x-space-sm gap-y-1 text-label-sm" : "grid grid-cols-1 gap-x-space-md gap-y-space-xs text-body-sm sm:grid-cols-[minmax(0,14rem)_1fr]"
      }
    >
      {champs.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-on-surface-variant">{libelle(k)}</dt>
          <dd className="min-w-0 break-words">{valeur(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

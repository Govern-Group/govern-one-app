"use client";

import { useState, type DragEvent, type KeyboardEvent } from "react";
import { useToast, WizardModal } from "@/components/ui";
import { cn } from "@/lib/cn";
import type {
  FormulaireVersement,
  ObjetLiePiece,
  PiecePreuve,
} from "@/types/preuves";
import { useT } from "@/i18n/client";

const CHAMP =
  "w-full px-3 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm focus:outline-hidden focus:ring-1 focus:ring-primary";
const LIBELLE = "font-label-sm text-label-sm font-semibold text-primary";
const CHECKBOX = "h-4 w-4 rounded accent-primary-container cursor-pointer";
const TON_OBJET = {
  primary: "bg-primary text-on-primary font-semibold",
  secondary: "bg-secondary text-on-secondary font-semibold",
  neutre: "bg-surface-container-high text-on-surface font-medium",
} as const;

type Objet = FormulaireVersement["objetsParDefaut"][number];

/** Route de l'objet GRC cité dans une étiquette (ex. « Risque R-087 » → /risques/R-087). */
function routeObjet(libelle: string) {
  const risque = libelle.match(/R-\d{3}/);
  if (risque) return `/risques/${risque[0]}`;
  if (/REC-/.test(libelle)) return "/audits/recommandations";
  if (/CTRL-/.test(libelle)) return "/controle-interne/matrice";
  if (/SIG-/.test(libelle)) return "/anti-corruption/signalements";
  if (/ACT-/.test(libelle)) return "/actions";
  return "/plan-conformite";
}

function iconeFichier(nom: string): Pick<PiecePreuve, "icone" | "iconeTon"> {
  if (/\.(xlsx?|csv)$/i.test(nom))
    return { icone: "table_chart", iconeTon: "secondary" };
  if (/\.(xml|json)$/i.test(nom))
    return { icone: "data_object", iconeTon: "secondary" };
  return { icone: "picture_as_pdf", iconeTon: "tertiary" };
}

async function empreinteSha256(fichier: File) {
  const octets = await crypto.subtle.digest(
    "SHA-256",
    await fichier.arrayBuffer(),
  );
  return Array.from(new Uint8Array(octets), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function versJJMMAAAA(iso: string) {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

/** Fenêtre en trois étapes « Versement d'une pièce probatoire » : calcule l'empreinte SHA-256 et consigne la pièce. */
export function ModaleVersement({
  ouverte,
  onFermer,
  formulaire,
  prochainId,
  onVerser,
}: {
  ouverte: boolean;
  onFermer: () => void;
  formulaire: FormulaireVersement;
  prochainId: string;
  onVerser: (piece: PiecePreuve) => void;
}) {
  const tr = useT();
  const toast = useToast();
  const [fichier, setFichier] = useState<File | null>(null);
  const [typePreuve, setTypePreuve] = useState("");
  const [dossier, setDossier] = useState(
    formulaire.dossiersCibles[0]?.id ?? "",
  );
  const [objets, setObjets] = useState<Objet[]>(formulaire.objetsParDefaut);
  const [saisieObjet, setSaisieObjet] = useState("");
  const [expiration, setExpiration] = useState("");
  const [permanente, setPermanente] = useState(false);
  const [gel, setGel] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  const reinitialiser = () => {
    setFichier(null);
    setTypePreuve("");
    setObjets(formulaire.objetsParDefaut);
    setSaisieObjet("");
    setExpiration("");
    setPermanente(false);
    setGel(false);
  };

  const ajouterObjet = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const libelle = saisieObjet.trim();
    if (libelle && !objets.some((o) => o.libelle === libelle))
      setObjets((l) => [...l, { libelle, ton: "neutre" }]);
    setSaisieObjet("");
  };

  const deposer = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setSurvol(false);
    if (e.dataTransfer.files[0]) setFichier(e.dataTransfer.files[0]);
  };

  const fermer = () => {
    reinitialiser();
    onFermer();
  };

  const sceller = async () => {
    if (!fichier) return;
    setEnvoi(true);
    const sha256 = await empreinteSha256(fichier);
    const objetsLies: ObjetLiePiece[] = objets.map((o) => ({
      libelle: o.libelle,
      href: routeObjet(o.libelle),
    }));
    onVerser({
      id: prochainId,
      dossierId: dossier,
      nom: fichier.name,
      ...iconeFichier(fichier.name),
      etiquettes: gel
        ? [{ type: "gel", libelle: tr("Gel de conservation") }]
        : [{ type: "neutre", libelle: tr("Nouveau versement") }],
      type: typePreuve,
      version: "v1.0 (Scellé)",
      objetsLies,
      validite: permanente
        ? { date: "Illimitée", note: tr("WORM illimité"), ton: "normal" }
        : expiration
          ? {
              date: versJJMMAAAA(expiration),
              note: tr("Renouvellement"),
              ton: "conforme",
            }
          : { date: "Non définie", note: tr("Sans échéance"), ton: "neutre" },
      proprietaire: formulaire.versePar,
      sha256,
      gelee: gel,
      statuts: ["verifiee", "worm"],
    });
    toast({
      title: tr("Pièce scellée et consignée"),
      description: tr(
        "#{prochainId} · SHA-256 {v2}… · jeton RFC 3161 apposé.",
        { prochainId, v2: sha256.slice(0, 8) },
      ),
    });
    setEnvoi(false);
    fermer();
  };

  return (
    <WizardModal
      open={ouverte}
      onClose={fermer}
      title={tr("Versement d'une pièce probatoire")}
      description={tr("Coffre-fort numérique opposable & Traçabilité SHA-256")}
      icon="enhanced_encryption"
      className="max-w-2xl"
      submitting={envoi}
      onSubmit={() => void sceller()}
      steps={[
        {
          id: "document",
          label: tr("Document"),
          validate: () =>
            fichier
              ? null
              : "Glissez-déposez ou sélectionnez la pièce à verser.",
          content: (
            <>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setSurvol(true);
                }}
                onDragLeave={() => setSurvol(false)}
                onDrop={deposer}
                className={cn(
                  "p-space-xl rounded-xl bg-surface border-2 border-dashed hover:border-primary-container transition-colors flex flex-col items-center justify-center text-center cursor-pointer group",
                  survol
                    ? "border-primary-container"
                    : "border-outline-variant/60",
                )}
              >
                <input
                  type="file"
                  className="sr-only"
                  accept=".pdf,.xml,.xlsx,.json"
                  onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
                />
                <div className="w-12 h-12 rounded-full bg-secondary-container/40 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-icon-3xl">
                    {fichier ? "task" : "cloud_upload"}
                  </span>
                </div>
                <span className="mt-2 font-label-md text-label-md font-semibold text-primary">
                  {fichier ? (
                    fichier.name
                  ) : (
                    <>
                      {tr("Glissez-déposez le document original ou")}{" "}
                      <span className="underline">
                        {tr("parcourez votre poste")}
                      </span>
                    </>
                  )}
                </span>
                <span className="font-caption text-caption text-on-surface-variant mt-1">
                  {tr(
                    "Formats acceptés : PDF, PDF/A, XML, XLSX, JSON (Max. 100 Mo) · Scellement WORM immédiat",
                  )}
                </span>
                <div className="mt-3 px-space-md py-1 rounded-full bg-surface-container-high flex items-center gap-1.5 text-secondary font-caption text-caption">
                  <span className="material-symbols-outlined text-icon-xs">
                    fingerprint
                  </span>
                  <span>
                    {tr(
                      "Calcul instantané de l'empreinte SHA-256 à l'importation",
                    )}
                  </span>
                </div>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="space-y-1">
                  <label className={LIBELLE} htmlFor="versement-type">
                    {tr("Type de preuve *")}
                  </label>
                  <select
                    id="versement-type"
                    className={cn(CHAMP, "h-10")}
                    required
                    value={typePreuve}
                    onChange={(e) => setTypePreuve(e.target.value)}
                  >
                    <option value="">
                      {tr("Sélectionner une typologie...")}
                    </option>
                    {formulaire.typesPreuve.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className={LIBELLE} htmlFor="versement-dossier">
                    {tr("Dossier réglementaire cible *")}
                  </label>
                  <select
                    id="versement-dossier"
                    className={cn(CHAMP, "h-10")}
                    required
                    value={dossier}
                    onChange={(e) => setDossier(e.target.value)}
                  >
                    {formulaire.dossiersCibles.map((d) => (
                      <option key={d.id} value={d.id}>
                        {tr(d.libelle)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          ),
        },
        {
          id: "rattachement",
          label: tr("Rattachement"),
          content: (
            <>
              <div className="space-y-1">
                <span className={LIBELLE}>
                  {tr("Période probatoire couverte *")}
                </span>
                <div className="grid grid-cols-2 gap-space-md">
                  <label>
                    <span className="font-caption text-caption text-on-surface-variant block mb-1">
                      {tr("Date début")}
                    </span>
                    <input
                      className={cn(CHAMP, "h-9")}
                      required
                      type="date"
                      defaultValue={formulaire.periode.debut}
                    />
                  </label>
                  <label>
                    <span className="font-caption text-caption text-on-surface-variant block mb-1">
                      {tr("Date fin")}
                    </span>
                    <input
                      className={cn(CHAMP, "h-9")}
                      required
                      type="date"
                      defaultValue={formulaire.periode.fin}
                    />
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className={LIBELLE} htmlFor="versement-objet">
                  {tr("Exigences & Objets GRC liés *")}
                </label>
                <div className="p-2 rounded-lg bg-surface flex flex-wrap gap-1.5 items-center">
                  {objets.map((o) => (
                    <span
                      key={o.libelle}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded font-caption text-caption",
                        TON_OBJET[o.ton],
                      )}
                    >
                      <span>{tr(o.libelle)}</span>
                      <button
                        className="material-symbols-outlined text-icon-xs"
                        type="button"
                        aria-label={tr("Retirer {libelle}", {
                          libelle: o.libelle,
                        })}
                        onClick={() =>
                          setObjets((l) =>
                            l.filter((x) => x.libelle !== o.libelle),
                          )
                        }
                      >
                        close
                      </button>
                    </span>
                  ))}
                  <input
                    id="versement-objet"
                    value={saisieObjet}
                    onChange={(e) => setSaisieObjet(e.target.value)}
                    onKeyDown={ajouterObjet}
                    className="flex-1 min-w-35 h-7 bg-transparent px-2 font-body-sm text-body-sm focus:outline-hidden"
                    placeholder={tr("+ Associer un objet...")}
                    type="text"
                  />
                </div>
              </div>
            </>
          ),
        },
        {
          id: "conservation",
          label: tr("Conservation"),
          nextLabel: tr("Sceller & Consigner (Signature RFC 3161)"),
          nextIcon: "verified",
          content: (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md pt-1">
                <div className="space-y-1">
                  <label className={LIBELLE} htmlFor="versement-expiration">
                    {tr("Date d'expiration / Renouvellement")}
                  </label>
                  <input
                    id="versement-expiration"
                    className={cn(CHAMP, "h-9 disabled:opacity-50")}
                    type="date"
                    value={expiration}
                    disabled={permanente}
                    onChange={(e) => setExpiration(e.target.value)}
                  />
                  <label className="flex items-center gap-2 mt-1.5 cursor-pointer">
                    <input
                      className={CHECKBOX}
                      type="checkbox"
                      checked={permanente}
                      onChange={(e) => setPermanente(e.target.checked)}
                    />
                    <span className="font-caption text-caption text-on-surface">
                      {tr("Conservation permanente (WORM illimité)")}
                    </span>
                  </label>
                </div>
                <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-center space-y-2">
                  <div className="flex items-start gap-2">
                    <input
                      className={cn(CHECKBOX, "mt-0.5")}
                      id="modal-freeze"
                      type="checkbox"
                      checked={gel}
                      onChange={(e) => setGel(e.target.checked)}
                    />
                    <div>
                      <label
                        className="font-label-sm text-label-sm font-semibold text-primary cursor-pointer"
                        htmlFor="modal-freeze"
                      >
                        {tr("Appliquer un Gel de conservation")}
                      </label>
                      <p className="font-caption text-caption text-on-surface-variant">
                        {tr(
                          "Séquestre juridique : verrouille la pièce contre toute purge, modification ou transfert jusqu'à mainlevée formelle RCCI.",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <p className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
                <span className="material-symbols-outlined text-icon-sm text-secondary">
                  security
                </span>
                <span>
                  {tr("Signature et jeton RFC 3161 apposés à l'enregistrement")}
                </span>
              </p>
            </>
          ),
        },
      ]}
    />
  );
}

"use client";

import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

/** Taille lisible d’un fichier (Ko / Mo). */
function taille(octets: number) {
  return octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

/** Icône selon l’extension. */
function icone(nom: string) {
  if (/\.pdf$/i.test(nom)) return "picture_as_pdf";
  if (/\.(png|jpe?g|heic|gif|webp)$/i.test(nom)) return "image";
  if (/\.(xlsx?|csv)$/i.test(nom)) return "table_chart";
  if (/\.zip$/i.test(nom)) return "folder_zip";
  if (/\.(json|xml)$/i.test(nom)) return "data_object";
  if (/\.eml$/i.test(nom)) return "mail";
  return "description";
}

/** Formats acceptés affichés (« .pdf,.png,image/jpeg » → « PDF, PNG, JPG »). */
function formats(accept?: string) {
  if (!accept) return "";
  const vus = accept
    .split(",")
    .map((a) => a.trim().replace(/^\./, "").split("/").pop() ?? "")
    .map((a) => ({ "vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx", jpeg: "jpg" })[a] ?? a)
    .filter((a) => a && a !== "*")
    .map((a) => a.toUpperCase());
  return [...new Set(vus)].join(", ");
}

/**
 * Zone de dépôt de fichiers : glisser-déposer ou parcourir, puis liste des fichiers choisis (retirables).
 * Le vrai champ `input[type=file]` porte `name` : le formulaire l’envoie tel quel (FormData).
 * `onFichiers` prévient le parent à chaque changement ; `immediat` vide la zone après l’avoir prévenu.
 */
export function ChampFichier({
  id,
  name,
  multiple,
  accept,
  required,
  aide,
  titre,
  compact,
  immediat,
  desactive,
  onFichiers,
  className,
}: {
  id?: string;
  /** Nom du champ envoyé avec le formulaire (facultatif quand `onFichiers` suffit). */
  name?: string;
  multiple?: boolean;
  accept?: string;
  required?: boolean;
  /** Précision après les formats (taille maximale, empreinte…). */
  aide?: string;
  /** Texte principal à la place de « Glissez… » (ex. pièce attendue). */
  titre?: string;
  /** Zone basse sur une ligne, avec un bouton « Parcourir ». */
  compact?: boolean;
  /** Les fichiers partent aussitôt (`onFichiers`) : la zone se vide ensuite. */
  immediat?: boolean;
  desactive?: boolean;
  onFichiers?: (fichiers: File[]) => void;
  className?: string;
}) {
  const t = useT();
  const champ = useRef<HTMLInputElement>(null);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [survol, setSurvol] = useState(false);

  /** Recopie la liste dans le vrai champ (envoi du formulaire) et prévient le parent. */
  const appliquer = (liste: File[]) => {
    const dt = new DataTransfer();
    liste.forEach((f) => dt.items.add(f));
    if (champ.current) champ.current.files = dt.files;
    onFichiers?.(liste);
    if (immediat) {
      if (champ.current) champ.current.value = "";
      setFichiers([]);
      return;
    }
    setFichiers(liste);
  };
  const ajouter = (nouveaux: FileList | null) => {
    if (!nouveaux?.length) return;
    const liste = [...nouveaux];
    appliquer(multiple ? [...fichiers, ...liste.filter((n) => !fichiers.some((f) => f.name === n.name && f.size === n.size))] : liste.slice(0, 1));
  };
  const deposer = (e: DragEvent) => {
    e.preventDefault();
    setSurvol(false);
    if (!desactive) ajouter(e.dataTransfer.files);
  };
  const lesFormats = formats(accept);
  const consigne = multiple ? t("Glissez vos fichiers ici ou") : t("Glissez votre fichier ici ou");

  return (
    <div className={cn("flex flex-col gap-space-sm", className)}>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={deposer}
        className={cn(
          "group relative flex cursor-pointer rounded-xl border-(length:--bordure-appuyee) border-dashed transition-colors",
          "focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/20",
          compact ? "items-center gap-space-md px-space-md py-space-sm text-left" : "flex-col items-center justify-center gap-1.5 px-space-lg py-space-lg text-center",
          survol ? "border-primary-container bg-forest-tint" : "border-outline-variant bg-surface-container-low/50 hover:border-primary-container/60 hover:bg-forest-tint/60",
          desactive && "pointer-events-none opacity-60",
        )}
      >
        <input
          ref={champ}
          id={id}
          name={name}
          type="file"
          multiple={multiple}
          accept={accept}
          disabled={desactive}
          required={required && fichiers.length === 0}
          onChange={(e) => ajouter(e.target.files)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full transition-colors",
            compact ? "h-9 w-9" : "h-10 w-10",
            survol ? "bg-primary-container text-on-primary" : "bg-surface-container-lowest text-primary-container shadow-xs",
          )}
        >
          <span className="material-symbols-outlined text-icon-lg">{survol ? "file_download" : "upload_file"}</span>
        </span>
        <span className={cn("flex flex-col gap-0.5", compact ? "min-w-0 flex-1" : "items-center")}>
          <span className="text-body-sm text-on-surface">
            {survol ? (
              t("Déposez ici")
            ) : titre ? (
              <span className="font-semibold">{titre}</span>
            ) : compact ? (
              t("Glissez un fichier ici")
            ) : (
              <>
                {consigne} <span className="font-semibold text-primary-container underline-offset-2 group-hover:underline">{t("parcourez")}</span>
              </>
            )}
          </span>
          {(lesFormats || aide) && (
            <span className="text-caption text-on-surface-variant">
              {lesFormats}
              {lesFormats && aide && " · "}
              {aide}
            </span>
          )}
        </span>
        {compact && !survol && (
          <span className="shrink-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-space-md py-1.5 text-label-sm font-semibold text-on-surface shadow-xs">
            {t("Parcourir")}
          </span>
        )}
      </label>

      {fichiers.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {fichiers.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2.5 rounded-lg border border-line bg-surface-container-lowest px-space-sm py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-forest-tint text-primary-container">
                <span className="material-symbols-outlined text-icon-md">{icone(f.name)}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-label-sm font-medium text-on-surface" title={f.name}>
                  {f.name}
                </span>
                <span className="text-tiny text-on-surface-variant tabular">{taille(f.size)}</span>
              </span>
              <span className="material-symbols-outlined text-icon-md text-success" aria-hidden>
                check_circle
              </span>
              <button
                type="button"
                onClick={() => appliquer(fichiers.filter((_, k) => k !== i))}
                aria-label={t("Retirer {nom}", { nom: f.name })}
                title={t("Retirer")}
                className="flex h-7 w-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-danger-tint hover:text-danger"
              >
                <span className="material-symbols-outlined text-icon-sm">close</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

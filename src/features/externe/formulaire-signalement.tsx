"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CanalSignalement } from "@/types/externe";

const CHAMP = "h-10 w-full rounded-md px-space-md text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:outline-hidden";

/** En-tête d'étape du formulaire (« Étape n sur 5 • … »). */
function EnTeteEtape({ etape, rubrique, titre, children }: { etape: number; rubrique: string; titre: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-space-xs text-label-sm font-semibold tracking-wider text-secondary uppercase">
        <span>Étape {etape} sur 5</span>
        <span>•</span>
        <span>{rubrique}</span>
      </div>
      <h2 className="text-headline-md text-primary">{titre}</h2>
      {children && <p className="text-body-sm text-on-surface-variant">{children}</p>}
    </div>
  );
}

const CARTE = "flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";

/** Formulaire de dépôt d'alerte en cinq étapes (mode d'anonymat, typologie, faits, périmètre, pièces). */
export function FormulaireSignalement({ canal, onEmettre }: { canal: CanalSignalement; onEmettre: () => void }) {
  const [mode, setMode] = useState(canal.modes[0].valeur);
  const [typologie, setTypologie] = useState(canal.typologies[0].valeur);
  const [description, setDescription] = useState("");
  const [fichiers, setFichiers] = useState<File[]>([]);
  const fichierRef = useRef<HTMLInputElement>(null);

  const emettre = (e: FormEvent) => {
    e.preventDefault();
    onEmettre();
  };

  return (
    <form className="flex flex-col gap-space-2xl" onSubmit={emettre}>
      <section className={CARTE}>
        <EnTeteEtape etape={1} rubrique="Confidentialité de la déclaration" titre="Choisissez votre niveau de protection" />
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
          {canal.modes.map((m) => (
            <label
              key={m.valeur}
              className="relative flex cursor-pointer flex-col rounded-xl bg-surface-container-low p-space-lg transition-all duration-200 hover:bg-surface-container"
            >
              <input
                className="peer sr-only"
                name="mode-anonymat"
                type="radio"
                value={m.valeur}
                checked={mode === m.valeur}
                onChange={() => setMode(m.valeur)}
              />
              <div className="pointer-events-none absolute inset-0 rounded-xl transition-all peer-checked:bg-secondary-fixed/10 peer-checked:ring-2 peer-checked:ring-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-primary" />
              <div className="relative z-10 mb-space-sm flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <Icon name={m.icone} size="2xl" className={m.recommande ? "text-secondary" : "text-on-surface-variant"} />
                  <span className="text-label-md font-semibold text-on-surface">{m.titre}</span>
                </div>
                <span
                  className={cn(
                    "rounded px-space-xs py-0.5 text-caption",
                    m.recommande ? "bg-secondary-fixed font-bold text-on-secondary-fixed" : "bg-surface-container text-on-surface-variant",
                  )}
                >
                  {m.etiquette}
                </span>
              </div>
              <p className="relative z-10 text-body-sm text-on-surface-variant">{m.texte}</p>
            </label>
          ))}
        </div>
        {mode === "nominatif" && (
          <div className="flex flex-col gap-space-md border-t border-surface-container pt-space-md">
            <div className="flex items-center gap-2 rounded bg-surface-container-high p-space-sm text-caption text-on-surface-variant">
              <Icon name="info" size="sm" className="text-secondary" />
              Ces données sont chiffrées avec la clé publique du Déontologue en chef. Aucun membre de votre hiérarchie n&apos;y a accès.
            </div>
            <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
              {canal.champsIdentite.map((c) => (
                <div key={c.id} className="flex flex-col gap-1">
                  <label htmlFor={`identite-${c.id}`} className="text-label-sm text-on-surface">
                    {c.libelle}
                  </label>
                  <input
                    id={`identite-${c.id}`}
                    className={cn(CHAMP, "bg-surface-container-lowest shadow-xs")}
                    placeholder={c.placeholder}
                    type={c.type}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className={CARTE}>
        <EnTeteEtape etape={2} rubrique="Qualification légale" titre="Nature & Typologie de l'alerte">
          Sélectionnez la catégorie principale correspondant aux faits observés.
        </EnTeteEtape>
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
          {canal.typologies.map((t) => (
            <label
              key={t.valeur}
              className="flex cursor-pointer items-start gap-space-md rounded-lg bg-surface-container-low p-space-md transition-all hover:bg-surface-container"
            >
              <input
                className="mt-1 accent-primary"
                name="typologie"
                type="radio"
                value={t.valeur}
                checked={typologie === t.valeur}
                onChange={() => setTypologie(t.valeur)}
              />
              <div className="flex flex-col">
                <span className="text-label-md font-semibold text-on-surface">{t.titre}</span>
                <span className="text-caption text-on-surface-variant">{t.description}</span>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className={CARTE}>
        <EnTeteEtape etape={3} rubrique="Exposition des circonstances" titre="Faits & Description détaillée">
          Décrivez précisément les actes observés avec la plus grande factualité possible.
        </EnTeteEtape>
        <div className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
          <div className="flex items-center gap-1 font-semibold text-primary">
            <Icon name="lightbulb" />
            <span>Recommandations pour faciliter l&apos;enquête déontologique :</span>
          </div>
          <ul className="list-inside list-disc space-y-1 text-on-surface-variant">
            {canal.recommandations.map((r) => (
              <li key={r.label}>
                <strong>{r.label}</strong> {r.texte}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center justify-between">
            <label className="text-label-md font-semibold text-on-surface" htmlFor="description-faits">
              Exposé circonstancié des faits<span className="text-error">*</span>
            </label>
            <span className="tabular text-caption text-on-surface-variant" aria-live="polite">
              {description.length} / {canal.longueurMax} caractères
            </span>
          </div>
          <textarea
            id="description-faits"
            className="w-full resize-y rounded-lg bg-surface-container-low p-space-md text-body-md text-on-surface shadow-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
            placeholder="Exposer les faits avec impartialité. Précisez si vous avez été témoin direct ou si les faits vous ont été rapportés..."
            required
            rows={7}
            maxLength={canal.longueurMax}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </section>

      <section className={CARTE}>
        <EnTeteEtape etape={4} rubrique="Périmètre géographique & Protagonistes" titre="Date, Localisation & Entités concernées" />
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="periode-faits" className="text-label-sm text-on-surface">
              Période ou date estimée des faits
            </label>
            <input
              id="periode-faits"
              className={cn(CHAMP, "bg-surface-container-low")}
              placeholder="Ex: Entre janvier 2024 et ce jour, ou le 14/10/2024"
              type="text"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="entite-faits" className="text-label-sm text-on-surface">
              Entité / Filiale / Pays
            </label>
            <select id="entite-faits" className={cn(CHAMP, "bg-surface-container-low")} defaultValue={canal.entites[0].valeur}>
              {canal.entites.map((e) => (
                <option key={e.valeur} value={e.valeur}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label htmlFor="personnes-faits" className="text-label-sm text-on-surface">
              Personnes physiques ou morales impliquées ou témoins
            </label>
            <input
              id="personnes-faits"
              className={cn(CHAMP, "bg-surface-container-low")}
              placeholder="Noms, fonctions ou départements (Sans obligation de certitude absolue)"
              type="text"
            />
            <span className="text-caption text-on-surface-variant">
              La désignation d&apos;une personne dans ce cadre bénéficie de la présomption d&apos;innocence jusqu&apos;à conclusion de l&apos;audit.
            </span>
          </div>
        </div>
      </section>

      <section className={CARTE}>
        <EnTeteEtape etape={5} rubrique="Éléments matériels probants" titre="Pièces justificatives & Preuves">
          Joignez les documents attestant de vos déclarations (Contrats, e-mails, relevés, bordereaux).
        </EnTeteEtape>
        <div
          role="button"
          tabIndex={0}
          onClick={() => fichierRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fichierRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setFichiers(Array.from(e.dataTransfer.files));
          }}
          className="relative flex w-full cursor-pointer flex-col items-center justify-center gap-space-sm rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low p-space-2xl text-center transition-all hover:bg-surface-container"
        >
          <input
            ref={fichierRef}
            className="hidden"
            multiple
            type="file"
            onChange={(e) => setFichiers(Array.from(e.target.files ?? []))}
          />
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container text-secondary">
            <Icon name="cloud_upload" size="3xl" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-label-md font-semibold text-on-surface">Glissez-déposez vos fichiers ici, ou cliquez pour parcourir</span>
            <span className="text-caption text-on-surface-variant">PDF, JPEG, PNG, EML, XLSX (Taille max cumulée : 40 Mo)</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-surface-container-lowest px-space-sm py-1 text-caption text-secondary shadow-xs">
            <Icon name="verified_user" size="sm" />
            Purge cryptographique automatique des métadonnées d&apos;identification (EXIF / Auteur)
          </div>
        </div>
        {fichiers.length > 0 && (
          <ul className="flex flex-col gap-space-xs">
            {fichiers.map((f, i) => (
              <li
                key={`${f.name}-${i}`}
                className="flex items-center justify-between rounded-md bg-surface-container-low p-space-sm text-body-sm text-on-surface"
              >
                <div className="flex items-center gap-2">
                  <Icon name="attachment" className="text-secondary" />
                  <span className="font-medium">{f.name}</span>
                  <span className="tabular font-mono text-caption text-on-surface-variant">
                    ({(f.size / 1024).toFixed(1).replace(".", ",")} Ko - EXIF purgé)
                  </span>
                </div>
                <span className="flex items-center gap-1 text-label-sm font-semibold text-secondary">
                  <Icon name="check_circle" size="sm" /> Scellé
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col gap-space-md">
        <label className="flex cursor-pointer items-start gap-space-sm">
          <input className="mt-1 rounded accent-primary" required type="checkbox" />
          <span className="text-body-sm text-on-surface-variant">
            J&apos;atteste sur l&apos;honneur signaler ces faits de bonne foi, sans intention de nuire ni contrepartie financière directe,
            conformément aux dispositions de protection des lanceurs d&apos;alerte (Loi Sapin II et normes UEMOA).
          </span>
        </label>
        <div className="flex items-center justify-end gap-space-md pt-space-sm">
          <button
            className="flex items-center gap-space-sm rounded-lg bg-primary px-space-2xl py-3 text-label-md font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container"
            type="submit"
          >
            <Icon name="lock" size="lg" />
            <span>Chiffrer et transmettre le signalement au Déontologue</span>
          </button>
        </div>
      </div>
    </form>
  );
}

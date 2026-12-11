import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Tr } from "@/i18n/client";

const CHAMP =
  "h-input rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-space-md text-body-sm text-on-surface transition-all focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-hidden disabled:opacity-60";

/** Largeur pleine sauf si une classe de largeur est fournie. */
const largeur = (className?: string) => (className && /(^|\s)(w-|flex-1)/.test(className) ? undefined : "w-full");

type FieldProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  htmlFor?: string;
  className?: string;
  /** Demi-largeur dans une grille de formulaire à deux colonnes. */
  demi?: boolean;
  children: ReactNode;
};

/** Champ de formulaire : libellé, contrôle, aide ou erreur. */
export function Field({ label, hint, error, required, htmlFor, className, demi, children }: FieldProps) {
  return (
    <div data-demi={demi || undefined} className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-label-sm text-on-surface-variant">
          <Tr>{label}</Tr>
          {required && <span className="text-error"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-label-sm text-danger">
          <Tr>{error}</Tr>
        </p>
      ) : (
        hint && (
          <p className="text-body-sm text-on-surface-variant">
            <Tr>{hint}</Tr>
          </p>
        )
      )}
    </div>
  );
}

type InputProps = ComponentProps<"input"> & { icon?: string; invalid?: boolean };

/** Champ texte (38 px), icône optionnelle à gauche. */
export function Input({ icon, invalid, className, ...rest }: InputProps) {
  const champ = <input {...rest} aria-invalid={invalid || undefined} className={cn(CHAMP, largeur(className), icon && "pl-9", invalid && "border-danger", className)} />;
  if (!icon) return champ;
  return (
    <div className="relative flex items-center">
      <Icon name={icon} className="pointer-events-none absolute left-space-md text-on-surface-variant" />
      {champ}
    </div>
  );
}

type SelectProps = ComponentProps<"select"> & { options: Array<string | { value: string; label: string }> };

/** Liste déroulante native stylée. */
export function Select({ options, className, ...rest }: SelectProps) {
  return (
    <select {...rest} className={cn(CHAMP, largeur(className), "cursor-pointer pr-space-xl", className)}>
      {options.map((o) => {
        const opt = typeof o === "string" ? { value: o, label: o } : o;
        return (
          <option key={opt.value} value={opt.value}>
            <Tr>{opt.label}</Tr>
          </option>
        );
      })}
    </select>
  );
}

/** Zone de texte multiligne. `compact` : deux lignes environ, le texte plus long défile à l’intérieur. */
export function Textarea({ className, compact, ...rest }: ComponentProps<"textarea"> & { compact?: boolean }) {
  return <textarea {...rest} className={cn(CHAMP.replace("h-input ", ""), largeur(className), compact ? "h-16 min-h-16 resize-y" : "h-auto min-h-24", "py-space-sm", className)} />;
}

type CheckProps = Omit<ComponentProps<"input">, "type"> & { label?: ReactNode; description?: ReactNode };

/** Case à cocher 16 px. */
export function Checkbox({ label, description, className, id, ...rest }: CheckProps) {
  const input = <input id={id} type="checkbox" {...rest} className={cn("h-4 w-4 shrink-0 cursor-pointer rounded-xs accent-primary-container", className)} />;
  if (!label) return input;
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-space-sm text-body-sm text-on-surface">
      <span className="mt-0.5 flex">{input}</span>
      <span>
        <Tr>{label}</Tr>
        {description && <span className="block text-on-surface-variant">{description}</span>}
      </span>
    </label>
  );
}

/** Bouton radio 16 px. */
export function Radio({ label, description, className, id, ...rest }: CheckProps) {
  const input = <input id={id} type="radio" {...rest} className={cn("h-4 w-4 shrink-0 cursor-pointer accent-primary-container", className)} />;
  if (!label) return input;
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-space-sm text-body-sm text-on-surface">
      <span className="mt-0.5 flex">{input}</span>
      <span>
        <Tr>{label}</Tr>
        {description && <span className="block text-on-surface-variant">{description}</span>}
      </span>
    </label>
  );
}

/** Interrupteur (case à cocher stylée, sans JavaScript). */
export function Toggle({ label, className, id, ...rest }: Omit<ComponentProps<"input">, "type"> & { label?: ReactNode }) {
  return (
    <label htmlFor={id} className={cn("inline-flex cursor-pointer items-center gap-space-sm", className)}>
      <span className="relative inline-flex">
        <input id={id} type="checkbox" role="switch" {...rest} className="peer sr-only" />
        <span className="h-5 w-9 rounded-full bg-surface-container-highest transition-colors peer-checked:bg-primary-container peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest" />
        <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface-container-lowest shadow-xs transition-transform peer-checked:translate-x-4" />
      </span>
      {label && (
        <span className="text-body-sm text-on-surface">
          <Tr>{label}</Tr>
        </span>
      )}
    </label>
  );
}

type SearchBarProps = ComponentProps<"input"> & { shortcut?: string; containerClassName?: string };

/** Barre de recherche avec raccourci clavier optionnel. */
export function SearchBar({ shortcut, className, containerClassName, ...rest }: SearchBarProps) {
  return (
    <div className={cn("relative flex items-center", containerClassName)}>
      <Icon name="search" className="pointer-events-none absolute left-space-md text-on-surface-variant" />
      <input type="search" {...rest} className={cn(CHAMP, largeur(className), "pl-9", shortcut && "pr-14", className)} />
      {shortcut && <kbd className="absolute right-space-md rounded border border-outline-variant/50 bg-surface-container px-1.5 py-0.5 text-mini text-on-surface-variant">{shortcut}</kbd>}
    </div>
  );
}

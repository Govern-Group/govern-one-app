import { cn } from "@/lib/cn";

/**
 * Interrupteur 44 × 24 px des maquettes d'administration (le `Toggle` du design system mesure 36 × 20 px).
 * Non contrôlé : sa valeur initiale vient des données, il se réinitialise avec le formulaire.
 */
export function Interrupteur({ id, label, defaultChecked, className }: { id: string; label: string; defaultChecked?: boolean; className?: string }) {
  return (
    <label htmlFor={id} className={cn("relative inline-flex cursor-pointer items-center", className)}>
      <input id={id} type="checkbox" role="switch" aria-label={label} defaultChecked={defaultChecked} className="peer sr-only" />
      <div className="peer h-6 w-11 rounded-full bg-surface-container-highest peer-checked:bg-primary-container peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-container after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-outline-variant after:bg-surface-container-lowest after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-surface-container-lowest" />
    </label>
  );
}

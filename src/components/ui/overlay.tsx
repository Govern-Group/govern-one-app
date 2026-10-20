"use client";

import { useEffect, useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

/** Ferme sur Échap et bloque le défilement de la page tant que `open` est vrai. */
function useOverlay(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);
}

type Props = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** Tiroir latéral droit d'inspection. */
export function Drawer({ open, onClose, title, description, children, footer, className, width = "max-w-xl" }: Props & { width?: string }) {
  useOverlay(open, onClose);
  const id = useId();
  return (
    <div className={cn("fixed inset-0 z-60", !open && "pointer-events-none")} aria-hidden={!open}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-ink/50 transition-opacity", open ? "opacity-100" : "opacity-0")} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-surface-container-lowest shadow-modal transition-transform duration-300",
          width,
          open ? "translate-x-0" : "translate-x-full",
          className,
        )}
      >
        <header className="flex items-start justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
          <div className="min-w-0">
            <h2 id={id} className="text-headline-sm text-primary">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-body-sm text-on-surface-variant">{description}</p>}
          </div>
          <IconButton icon="close" label="Fermer" onClick={onClose} />
        </header>
        <div className="flex-1 overflow-y-auto px-space-xl py-space-lg">{children}</div>
        {footer && <footer className="flex items-center justify-end gap-space-sm border-t border-line px-space-xl py-space-md">{footer}</footer>}
      </aside>
    </div>
  );
}

/** Boîte de dialogue modale centrée. */
export function Modal({ open, onClose, title, description, children, footer, className }: Props) {
  useOverlay(open, onClose);
  const id = useId();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto p-space-md">
      <div onClick={onClose} className="absolute inset-0 bg-ink/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn("relative w-full max-w-lg rounded-xl border border-line bg-surface-container-lowest shadow-modal", className)}
      >
        <header className="flex items-start justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
          <div className="min-w-0">
            <h2 id={id} className="text-headline-sm text-primary">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-body-sm text-on-surface-variant">{description}</p>}
          </div>
          <IconButton icon="close" label="Fermer" onClick={onClose} />
        </header>
        <div className="px-space-xl py-space-lg">{children}</div>
        {footer && <footer className="flex items-center justify-end gap-space-sm border-t border-line px-space-xl py-space-md">{footer}</footer>}
      </div>
    </div>
  );
}

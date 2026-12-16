"use client";

import { useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";
import { useT } from "@/i18n/client";
import { Tr } from "@/i18n/client";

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

/**
 * Tiroir latéral droit d'inspection.
 * `entete` remplace l'en-tête standard (il reçoit l'identifiant du titre et doit fournir sa propre fermeture) ;
 * `corpsClassName` remplace les marges du corps défilant (mise en colonnes à défilement propre, par exemple).
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  width = "max-w-xl",
  entete,
  corpsClassName,
}: Props & { width?: string; entete?: (idTitre: string) => ReactNode; corpsClassName?: string }) {
  const t = useT();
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
        {entete ? (
          entete(id)
        ) : (
          <header className="flex items-start justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
            <div className="min-w-0">
              <h2 id={id} className="text-headline-sm text-primary">
                <Tr>{title}</Tr>
              </h2>
              {description && (
                <p className="mt-0.5 text-body-sm text-on-surface-variant">
                  <Tr>{description}</Tr>
                </p>
              )}
            </div>
            <IconButton icon="close" label={t("Fermer")} onClick={onClose} />
          </header>
        )}
        <div className={cn("flex-1 overflow-y-auto", corpsClassName ?? "px-space-xl py-space-lg")}>{children}</div>
        {footer && <footer className="flex items-center justify-end gap-space-sm border-t border-line px-space-xl py-space-md">{footer}</footer>}
      </aside>
    </div>
  );
}

/** Boîte de dialogue modale centrée. */
export function Modal({ open, onClose, title, description, children, footer, className }: Props) {
  const t = useT();
  useOverlay(open, onClose);
  const id = useId();
  if (!open) return null;
  // Portail sur <body> : un parent fixe (barre du haut, z-40) enfermerait sinon le voile sous la barre latérale.
  return createPortal(
    <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto p-space-md">
      <div onClick={onClose} className="absolute inset-0 bg-ink/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn("relative w-full rounded-xl border border-line bg-surface-container-lowest shadow-modal", !/(^|\s)max-w-/.test(className ?? "") && "max-w-lg", className)}
      >
        <header className="flex items-start justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
          <div className="min-w-0">
            <h2 id={id} className="text-headline-sm text-primary">
              <Tr>{title}</Tr>
            </h2>
            {description && (
              <p className="mt-0.5 text-body-sm text-on-surface-variant">
                <Tr>{description}</Tr>
              </p>
            )}
          </div>
          <IconButton icon="close" label={t("Fermer")} onClick={onClose} />
        </header>
        <div className="px-space-xl py-space-lg">{children}</div>
        {footer && <footer className="flex items-center justify-end gap-space-sm border-t border-line px-space-xl py-space-md">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

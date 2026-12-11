"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { useT } from "@/i18n/client";
import { Tr } from "@/i18n/client";

type ToastTone = "success" | "info" | "warning" | "danger";
type ToastMessage = { id: number; title: string; description?: string; tone: ToastTone };

const ICONES: Record<ToastTone, string> = { success: "check_circle", info: "info", warning: "warning", danger: "error" };
const TONS: Record<ToastTone, string> = {
  success: "border-success-line text-success",
  info: "border-info-line text-info",
  warning: "border-warning-line text-warning",
  danger: "border-danger-line text-danger",
};

const ToastContext = createContext<(t: Omit<ToastMessage, "id" | "tone"> & { tone?: ToastTone }) => void>(() => {});

/** Notification éphémère affichée en bas à droite. */
export function Toast({ title, description, tone = "success", onClose }: Omit<ToastMessage, "id" | "tone"> & { tone?: ToastTone; onClose?: () => void }) {
  const tr = useT();
  return (
    <div role="status" className={cn("flex w-80 items-start gap-space-sm rounded-xl border bg-surface-container-lowest p-space-md shadow-popover", TONS[tone])}>
      <Icon name={ICONES[tone]} size="lg" />
      <div className="min-w-0 flex-1">
        <p className="text-label-md text-on-surface">
          <Tr>{title}</Tr>
        </p>
        {description && (
          <p className="text-body-sm text-on-surface-variant">
            <Tr>{description}</Tr>
          </p>
        )}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label={tr("Fermer")} className="text-on-surface-variant hover:text-on-surface">
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
}

/** Fournit `useToast()` aux composants descendants. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const suivant = useRef(0);
  const fermer = useCallback((id: number) => setToasts((l) => l.filter((t) => t.id !== id)), []);
  const afficher = useCallback(
    (t: Omit<ToastMessage, "id" | "tone"> & { tone?: ToastTone }) => {
      const id = ++suivant.current;
      setToasts((l) => [...l, { tone: "success", ...t, id }]);
      setTimeout(() => fermer(id), 4000);
    },
    [fermer],
  );
  return (
    <ToastContext.Provider value={afficher}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed right-8 bottom-8 z-70 flex flex-col gap-space-sm">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast {...t} onClose={() => fermer(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Affiche une notification : `toast({ title: "Enregistré" })`. */
export function useToast() {
  return useContext(ToastContext);
}

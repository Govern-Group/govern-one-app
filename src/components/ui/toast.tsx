"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { useT } from "@/i18n/client";
import { Tr } from "@/i18n/client";

type ToastTone = "success" | "info" | "warning" | "danger";
type ToastAction = { label: string; onClick: () => void };
type ToastMessage = { id: number; title: string; description?: string; tone: ToastTone; action?: ToastAction };
type ToastOptions = Omit<ToastMessage, "id" | "tone"> & { tone?: ToastTone };

const ICONES: Record<ToastTone, string> = { success: "check_circle", info: "info", warning: "warning", danger: "error" };
/** Sur le fond vert forêt, seul l’icône porte le ton du message. */
const TONS: Record<ToastTone, string> = {
  success: "text-success-line",
  info: "text-info-line",
  warning: "text-warning-line",
  danger: "text-danger-line",
};
/** Durée d’affichage (ms) ; le survol ou le focus la met en pause. */
const DUREES: Record<ToastTone, number> = { success: 5000, info: 5000, warning: 8000, danger: 8000 };
const MAX_VISIBLES = 3;

const ToastContext = createContext<(t: ToastOptions) => void>(() => {});

/** Notification éphémère : pilule vert forêt centrée en bas de l’écran. */
export function Toast({ title, description, tone = "success", action, onClose }: ToastOptions & { onClose?: () => void }) {
  const tr = useT();
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className="flex max-w-xl animate-toast-entree items-center gap-space-sm rounded-full bg-forest py-2.5 ps-3.5 pe-2.5 text-on-primary shadow-toast"
    >
      <Icon name={ICONES[tone]} size="md" filled className={cn("shrink-0", TONS[tone])} />
      <p className="min-w-0 flex-1 text-body-sm">
        <span className="font-semibold">
          <Tr>{title}</Tr>
        </span>
        {description && (
          <span className="text-on-primary/70">
            {" · "}
            <Tr>{description}</Tr>
          </span>
        )}
      </p>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick();
            onClose?.();
          }}
          className="h-8 shrink-0 rounded-xl bg-on-primary/15 px-3 text-label-md text-on-primary transition-colors hover:bg-on-primary/25"
        >
          <Tr>{action.label}</Tr>
        </button>
      )}
      {onClose && (
        <button type="button" onClick={onClose} aria-label={tr("Fermer")} className="flex shrink-0 rounded-md p-0.5 text-on-primary/60 hover:text-on-primary">
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
}

/** Un toast de la pile, avec son compte à rebours suspendu au survol ou au focus. */
function ToastMinute({ message, onClose }: { message: ToastMessage; onClose: () => void }) {
  const [enPause, setEnPause] = useState(false);
  const reste = useRef(DUREES[message.tone]);
  useEffect(() => {
    if (enPause) return;
    const debut = Date.now();
    const minuteur = setTimeout(onClose, reste.current);
    return () => {
      clearTimeout(minuteur);
      reste.current -= Date.now() - debut;
    };
  }, [enPause, onClose]);
  return (
    <div className="pointer-events-auto" onMouseEnter={() => setEnPause(true)} onMouseLeave={() => setEnPause(false)} onFocus={() => setEnPause(true)} onBlur={() => setEnPause(false)}>
      <Toast {...message} onClose={onClose} />
    </div>
  );
}

/** Fournit `useToast()` aux composants descendants. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const suivant = useRef(0);
  const fermer = useCallback((id: number) => setToasts((l) => l.filter((t) => t.id !== id)), []);
  const afficher = useCallback((t: ToastOptions) => {
    const id = ++suivant.current;
    setToasts((l) => [...l, { tone: "success" as const, ...t, id }].slice(-MAX_VISIBLES));
  }, []);

  // Échap ferme la notification la plus récente.
  useEffect(() => {
    if (toasts.length === 0) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer(toasts[toasts.length - 1].id);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [toasts, fermer]);

  return (
    <ToastContext.Provider value={afficher}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-70 flex flex-col items-center gap-space-sm">
        {toasts.map((t) => (
          <ToastMinute key={t.id} message={t} onClose={() => fermer(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Affiche une notification : `toast({ title: "Enregistré" })`, avec action facultative `action: { label, onClick }`. */
export function useToast() {
  return useContext(ToastContext);
}

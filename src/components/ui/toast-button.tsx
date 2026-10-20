"use client";

import type { ComponentProps, ReactNode } from "react";
import { useToast } from "./toast";

type Props = Omit<ComponentProps<"button">, "onClick"> & {
  /** Titre de la notification affichée au clic. */
  toast: string;
  toastDescription?: string;
  toastTone?: "success" | "info" | "warning" | "danger";
  children: ReactNode;
};

/**
 * Bouton dont l'action (simulée avec les mocks) se conclut par une notification.
 * Garde les classes fournies telles quelles pour reproduire fidèlement les maquettes.
 */
export function ToastButton({ toast: titre, toastDescription, toastTone = "success", children, type = "button", ...rest }: Props) {
  const toast = useToast();
  return (
    <button type={type} {...rest} onClick={() => toast({ title: titre, description: toastDescription, tone: toastTone })}>
      {children}
    </button>
  );
}

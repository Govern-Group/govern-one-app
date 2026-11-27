"use client";

import { PageBody, PageMain } from "@/components/layout/page";
import { Button, EmptyState } from "@/components/ui";

/** Erreur d'une page de l'espace organisation (API indisponible, droit manquant…). */
export default function Erreur({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <PageMain>
      <PageBody>
        <EmptyState
          icon="cloud_off"
          title="Cette page n’a pas pu être chargée"
          description={
            process.env.NODE_ENV === "development"
              ? error.message
              : "Le service est momentanément indisponible, ou vous n’avez pas accès à ces données."
          }
          action={
            <Button icon="refresh" onClick={() => retry()}>
              Réessayer
            </Button>
          }
        />
      </PageBody>
    </PageMain>
  );
}

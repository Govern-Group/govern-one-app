"use client";

import { PageBody, PageMain } from "@/components/layout/page";
import { Button, EmptyState } from "@/components/ui";
import { useT } from "@/i18n/client";

/** Erreur d'une page de l'espace organisation (API indisponible, droit manquant…). */
export default function Erreur({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const tr = useT();
  const t = useT();
  return (
    <PageMain>
      <PageBody>
        <EmptyState
          icon="cloud_off"
          title={t("Cette page n’a pas pu être chargée")}
          description={process.env.NODE_ENV === "development" ? error.message : t("Le service est momentanément indisponible, ou vous n’avez pas accès à ces données.")}
          action={
            <Button icon="refresh" onClick={() => retry()}>
              {tr("Réessayer")}
            </Button>
          }
        />
      </PageBody>
    </PageMain>
  );
}

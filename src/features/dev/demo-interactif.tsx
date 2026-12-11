"use client";

import { useState } from "react";
import { Button, Drawer, Modal, Pagination, Tabs, ToastProvider, useToast } from "@/components/ui";
import { useT } from "@/i18n/client";

function Declencheurs() {
  const tr = useT();
  const t = useT();
  const [tiroir, setTiroir] = useState(false);
  const [modale, setModale] = useState(false);
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-space-sm">
      <Button variant="secondary" icon="right_panel_open" onClick={() => setTiroir(true)}>
        {t("Ouvrir le tiroir")}
      </Button>
      <Button variant="secondary" icon="open_in_new" onClick={() => setModale(true)}>
        {t("Ouvrir la modale")}
      </Button>
      <Button icon="notifications" onClick={() => toast({ title: "Politique enregistrée", description: "La version 3.2 a été publiée." })}>
        {t("Afficher une notification")}
      </Button>
      <Drawer
        open={tiroir}
        onClose={() => setTiroir(false)}
        title={t("Fiche du risque R-052")}
        description={t("Attaque par ransomware ciblant le core banking")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTiroir(false)}>
              {tr("Annuler")}
            </Button>
            <Button onClick={() => setTiroir(false)}>{tr("Enregistrer")}</Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">{t("Contenu du tiroir d'inspection.")}</p>
      </Drawer>
      <Modal
        open={modale}
        onClose={() => setModale(false)}
        title={t("Confirmer l'export")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModale(false)}>
              {tr("Annuler")}
            </Button>
            <Button onClick={() => setModale(false)}>{tr("Confirmer")}</Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">{t("Le registre sera exporté au format PDF horodaté.")}</p>
      </Modal>
    </div>
  );
}

/** Démonstration des composants interactifs de /dev/composants. */
export function DemoInteractif() {
  const tr = useT();
  return (
    <ToastProvider>
      <div className="space-y-space-xl">
        <Tabs
          items={[
            { id: "registre", label: "Registre", count: 142 },
            { id: "kri", label: "Indicateurs KRI", count: 28 },
            { id: "incidents", label: "Incidents & Pertes", count: 14 },
          ]}
          panels={{
            registre: <p className="pt-space-md text-body-sm text-on-surface-variant">{tr("Panneau « Registre ».")}</p>,
            kri: <p className="pt-space-md text-body-sm text-on-surface-variant">{tr("Panneau « Indicateurs KRI ».")}</p>,
            incidents: <p className="pt-space-md text-body-sm text-on-surface-variant">{tr("Panneau « Incidents & Pertes ».")}</p>,
          }}
        />
        <Tabs
          variant="segmented"
          items={[
            { id: "grille", label: "Grille", icon: "grid_view" },
            { id: "tableau", label: "Tableau", icon: "table_rows" },
          ]}
        />
        <Pagination total={6} showEdges />
        <Pagination total={4} textual />
        <Declencheurs />
      </div>
    </ToastProvider>
  );
}

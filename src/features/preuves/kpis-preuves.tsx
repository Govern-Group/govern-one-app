import { cn } from "@/lib/cn";
import type { KpiPreuves } from "@/types/preuves";
import { getT } from "@/i18n/serveur";

const TONS: Record<KpiPreuves["ton"], { icone: string; valeur: string; unite: string; barre: string }> = {
  primary: { icone: "bg-surface-container-low text-primary", valeur: "text-primary", unite: "text-secondary", barre: "bg-primary/20" },
  "secondary-alt": { icone: "bg-surface-container-low text-secondary", valeur: "text-on-surface", unite: "text-primary", barre: "bg-secondary-fixed-dim" },
  secondary: { icone: "bg-surface-container-low text-secondary", valeur: "text-secondary", unite: "text-secondary", barre: "bg-secondary" },
  tertiary: { icone: "bg-tertiary-fixed text-tertiary", valeur: "text-tertiary", unite: "text-tertiary", barre: "bg-tertiary" },
};

/** Quatre indicateurs du coffre-fort numérique. */
export async function KpisPreuves({ kpis }: { kpis: KpiPreuves[] }) {
  const tr = await getT();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-xl">
      {kpis.map((k) => {
        const t = TONS[k.ton];
        return (
          <div key={k.libelle} className="bg-surface-container-lowest p-space-xl rounded-xl flex flex-col justify-between shadow-xs relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{tr(k.libelle)}</span>
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", t.icone)}>
                <span className="material-symbols-outlined text-icon-lg">{k.icone}</span>
              </div>
            </div>
            <div className="mt-space-md">
              <div className="flex items-baseline gap-2">
                <span className={cn("font-headline-xl text-headline-xl font-bold tabular", t.valeur)}>{k.valeur}</span>
                <span className={cn("font-caption text-caption font-semibold", t.unite)}>{k.unite}</span>
              </div>
              <p className="font-caption text-caption text-on-surface-variant mt-1">{tr(k.note)}</p>
            </div>
            <div className={cn("absolute bottom-0 left-0 right-0 h-1", t.barre)} />
          </div>
        );
      })}
    </div>
  );
}

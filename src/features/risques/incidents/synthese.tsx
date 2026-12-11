import { formatNombre } from "@/lib/format";
import type { RegistreIncidents } from "@/types/risques-incidents";
import { getT } from "@/i18n/serveur";

/** Pertes nettes par catégorie Bâle et évolution mensuelle. */
export async function AnalysePertes({ registre }: { registre: RegistreIncidents }) {
  const tr = await getT();
  const parCategorie = registre.categories
    .map((c) => {
      const liste = registre.incidents.filter((i) => i.categorie === c.id);
      return { ...c, nombre: liste.length, brute: liste.reduce((t, i) => t + i.perteBrute, 0), nette: liste.reduce((t, i) => t + i.perteNette, 0) };
    })
    .filter((c) => c.nombre > 0)
    .sort((a, b) => b.nette - a.nette);
  const maxCategorie = Math.max(...parCategorie.map((c) => c.brute), 1);
  const maxMois = Math.max(...registre.mois.map((m) => m.perteNette), 1);
  return (
    <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-5">
      <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg xl:col-span-3">
        <div className="flex flex-wrap items-start justify-between gap-space-sm">
          <div>
            <h2 className="text-body-lg font-semibold text-ink">{tr("Pertes par catégorie")}</h2>
            <p className="mt-0.5 font-caption text-caption text-on-surface-variant">{tr("Seules les catégories touchées sont affichées, en millions de FCFA.")}</p>
          </div>
          <div className="flex items-center gap-space-md font-caption text-caption text-on-surface-variant">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-error" /> {tr("Perte nette")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-error/25" /> {tr("Récupérée")}
            </span>
          </div>
        </div>
        <ul className="mt-space-lg space-y-space-md">
          {parCategorie.map((c) => (
            <li key={c.id} className="grid grid-cols-1 items-center gap-space-xs sm:grid-cols-12 sm:gap-space-md">
              <div className="flex min-w-0 items-center gap-space-sm sm:col-span-6">
                <span className="material-symbols-outlined text-icon-md text-outline">{c.icone}</span>
                <span className="truncate font-label-md text-label-md font-semibold text-on-surface" title={tr(c.libelle)}>
                  {tr(c.libelle)}
                </span>
                <span className="shrink-0 font-caption text-caption text-outline tabular">({c.nombre})</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-container-high sm:col-span-4">
                <div className="h-full bg-error" style={{ width: `${(c.nette / maxCategorie) * 100}%` }} />
                <div className="h-full bg-error/25" style={{ width: `${((c.brute - c.nette) / maxCategorie) * 100}%` }} />
              </div>
              <div className="text-right font-label-sm text-label-sm font-semibold text-on-surface tabular sm:col-span-2">{formatNombre(c.nette)}</div>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col rounded-2xl border border-line bg-surface-container-lowest p-space-lg xl:col-span-2">
        <h2 className="text-body-lg font-semibold text-ink">{tr("Évolution mensuelle")}</h2>
        <p className="mt-0.5 font-caption text-caption text-on-surface-variant">{tr("Nombre d'incidents et pertes nettes par mois de survenance.")}</p>
        <div className="mt-space-lg flex flex-1 items-end justify-around gap-space-lg border-b border-outline-variant/50">
          {registre.mois.map((m) => (
            <div key={m.libelle} className="flex h-40 w-16 flex-col items-center justify-end gap-space-xs">
              <span className="font-label-sm text-label-sm font-bold text-primary tabular">{formatNombre(m.perteNette)}</span>
              <div className="w-full rounded-t-md bg-primary-container" style={{ height: `${Math.max(4, (m.perteNette / maxMois) * 80)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-space-xs flex justify-around gap-space-lg">
          {registre.mois.map((m) => (
            <div key={m.libelle} className="w-16 text-center">
              <div className="font-caption text-caption whitespace-nowrap text-on-surface-variant">{m.libelle.split(" ")[0]}</div>
              <div className="font-caption text-caption text-outline tabular">{m.nombre} incid.</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

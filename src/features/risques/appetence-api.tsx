import Link from "next/link";
import { Badge } from "@/components/ui";
import type { AppetenceReelle } from "@/lib/api/risques-appetence-reelle";

const CARTE = "flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const TITRE = "flex items-center gap-2 font-label-md text-label-md font-bold text-primary";

/** Appétit au risque par catégorie, dépassements et risques critiques sans contrôle (API réelle). */
export function AppetenceApi({ a }: { a: AppetenceReelle }) {
  return (
    <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-3">
      <section aria-labelledby="titre-appetit" className={`${CARTE} xl:col-span-2`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="titre-appetit" className={TITRE}>
            <span className="material-symbols-outlined text-icon-lg text-primary-container">speed</span>
            Appétit au risque par catégorie
          </h2>
          <Badge tone={a.couvertes ? "success" : "warning"} size="xs">
            {a.couvertes}/{a.total} catégories avec seuil{a.version ? ` • version ${a.version}` : ""}
          </Badge>
        </div>
        {a.couvertes === 0 && (
          <p className="rounded-lg bg-warning-tint p-space-sm text-body-sm text-on-surface">
            Aucun seuil d’appétit n’est défini : les dépassements ne peuvent pas être détectés. Les seuils se fixent dans le jeu de paramètres « Appétit au risque », approuvé par l’instance
            compétente.
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/50 font-caption text-caption text-on-surface-variant uppercase">
                <th className="py-2 pr-4 font-semibold">Catégorie</th>
                <th className="py-2 pr-4 font-semibold">Seuil tolérable</th>
                <th className="py-2 font-semibold">Énoncé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {a.categories.map((c) => (
                <tr key={c.code}>
                  <td className="py-2 pr-4 font-medium text-on-surface">{c.libelle}</td>
                  <td className="py-2 pr-4">{c.seuil ? <Badge size="xs">{c.seuil}</Badge> : <span className="text-outline">Sans seuil</span>}</td>
                  <td className="py-2 text-on-surface-variant">{c.enonce || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-col gap-space-xl">
        <section aria-labelledby="titre-depassements" className={CARTE}>
          <h2 id="titre-depassements" className={TITRE}>
            <span className="material-symbols-outlined text-icon-lg text-error">emergency_home</span>
            Dépassements d’appétit ({a.depassements.length})
          </h2>
          {a.depassements.length ? (
            <ul className="flex flex-col gap-2">
              {a.depassements.map((d) => (
                <li key={d.id}>
                  <Link href={`/risques/${d.risqueId}`} className="flex flex-col gap-0.5 rounded-lg bg-surface-container-low p-3 transition-colors hover:bg-surface-container">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-label-sm font-semibold text-on-surface">{d.reference}</span>
                      <Badge tone={d.etat === "Ouvert" ? "danger-soft" : "muted"} size="xs">
                        {d.etat}
                      </Badge>
                    </span>
                    <span className="text-body-sm text-on-surface">{d.titre}</span>
                    <span className="font-caption text-caption text-on-surface-variant">
                      Résiduel {d.niveau}
                      {d.seuil && ` > seuil ${d.seuil}`}
                      {d.depuis && ` • depuis le ${d.depuis}`}
                      {d.traitement && ` • ${d.traitement}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body-sm text-on-surface-variant">Aucun dépassement sur votre périmètre.</p>
          )}
        </section>

        <section aria-labelledby="titre-non-couverts" className={CARTE}>
          <h2 id="titre-non-couverts" className={TITRE}>
            <span className="material-symbols-outlined text-icon-lg text-primary-container">shield_question</span>
            Risques critiques sans contrôle ({a.nonCouverts.length})
          </h2>
          {a.nonCouverts.length ? (
            <ul className="flex flex-col gap-1.5">
              {a.nonCouverts.map((r) => (
                <li key={r.id}>
                  <Link href={`/risques/${r.id}`} className="flex items-center gap-2 text-body-sm text-on-surface hover:underline">
                    <span className="font-mono font-semibold">{r.reference}</span>
                    <span className="truncate">{r.titre}</span>
                    {r.entite && <span className="text-caption text-outline">{r.entite}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body-sm text-on-surface-variant">Aucun risque à l’inhérent Critique sans contrôle lié.</p>
          )}
        </section>
      </div>
    </div>
  );
}

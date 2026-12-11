import Link from "next/link";
import { Badge } from "@/components/ui";
import type { ModuleOffre, PackOffre } from "@/types/administration-offre";
import { CARTE, ETAT_MODULE, EnTeteBloc, formatXof } from "./commun";
import { getT } from "@/i18n/serveur";

/** Modules fonctionnels compris dans l'offre, chacun menant à son espace. */
export async function ModulesCarte({ modules }: { modules: ModuleOffre[] }) {
  const tr = await getT();
  const t = await getT();
  const inclus = modules.filter((m) => m.etat === "inclus").length;
  return (
    <section className={CARTE} aria-labelledby="titre-modules">
      <EnTeteBloc
        icone="widgets"
        titre={<span id="titre-modules">{tr("Modules de la plateforme")}</span>}
        description={t("{inclus} modules sur {length} inclus dans l'offre Enterprise, pour les 4 entités du groupe.", { inclus, length: modules.length })}
      />
      <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        {modules.map((m) => {
          const etat = ETAT_MODULE[m.etat];
          return (
            <li key={m.id}>
              <Link
                href={m.href}
                className="group flex h-full items-center gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-space-sm transition-colors hover:border-outline-variant hover:bg-surface-container-low/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-surface-container-low text-primary-container">
                  <span className="material-symbols-outlined text-icon-md">{m.icone}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-label-md text-label-sm font-semibold text-on-surface group-hover:text-primary">{t(m.libelle)}</span>
                  <span className="font-caption text-caption text-on-surface-variant">{m.detail}</span>
                </span>
                {m.etat === "inclus" ? (
                  <span className="material-symbols-outlined shrink-0 text-icon-md text-secondary" title={t(etat.libelle)} aria-label={t(etat.libelle)}>
                    check_circle
                  </span>
                ) : (
                  <Badge tone={etat.ton} size="xs">
                    {t(etat.libelle)}
                  </Badge>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Packs réglementaires : inclus, options souscrites, essais et options disponibles. */
export async function PacksCarte({ packs }: { packs: PackOffre[] }) {
  const tr = await getT();
  const t = await getT();
  const options = packs.filter((p) => p.etat === "option");
  const coutOptions = options.reduce((s, p) => s + (p.prixAnnuelHt ?? 0), 0);
  return (
    <section className={CARTE} aria-labelledby="titre-packs">
      <EnTeteBloc
        icone="inventory"
        titre={<span id="titre-packs">{tr("Packs réglementaires")}</span>}
        description={`${packs.filter((p) => p.etat === "inclus").length} inclus, ${options.length} en option (${formatXof(coutOptions)} HT / an), ${packs.filter((p) => p.etat === "essai").length} en essai.`}
      >
        <Link href="/packs" className="flex items-center gap-1 font-label-md text-label-sm font-semibold whitespace-nowrap text-primary-container transition-colors hover:text-primary">
          <span>{t("Catalogue des packs")}</span>
          <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
        </Link>
      </EnTeteBloc>
      <ul className="flex flex-col divide-y divide-outline-variant/40">
        {packs.map((p) => {
          const etat = ETAT_MODULE[p.etat];
          return (
            <li key={p.id} className="flex items-center gap-space-md py-space-sm first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-label-md text-label-sm font-semibold text-on-surface" title={t(p.titre)}>
                  {t(p.titre)}
                </span>
                <span className="truncate font-caption text-caption text-on-surface-variant">
                  {p.autorite} • {p.detail}
                </span>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <Badge tone={etat.ton} size="xs">
                  {t(etat.libelle)}
                </Badge>
                {p.prixAnnuelHt && <span className="font-caption text-caption whitespace-nowrap text-on-surface-variant tabular">{formatXof(p.prixAnnuelHt)} / an</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import Link from "next/link";
import { getT } from "@/i18n/serveur";

/** Module absent de l’Édition, fonction désactivée ou droit manquant : état explicite à la place de l’écran. */
export async function ModuleIndisponible({
  module,
  horsEdition,
  message,
}: {
  module: string;
  horsEdition: boolean;
  message: string;
}) {
  const t = await getT();
  return (
    <section className="flex flex-col items-center gap-space-md rounded-xl bg-surface-container-lowest p-space-2xl text-center shadow-xs">
      <span className="material-symbols-outlined text-display text-outline">
        {horsEdition ? "workspace_premium" : "lock"}
      </span>
      <h2 className="font-headline-sm text-headline-sm text-on-surface">
        {horsEdition
          ? t("Module non inclus dans votre Édition")
          : t("Module non accessible")}
      </h2>
      <p className="font-label-md text-label-md text-on-surface">{t(module)}</p>
      <p className="max-w-xl text-body-md text-on-surface-variant">
        {t(message)}
      </p>
      {horsEdition && (
        <Link
          href="/administration/offre"
          className="rounded bg-primary-container px-space-lg py-space-sm font-label-md text-label-md font-semibold text-on-primary"
        >
          {t("Voir l’offre et les Éditions")}
        </Link>
      )}
    </section>
  );
}

import { Icon } from "@/components/ui";
import type { RegistreTiers } from "@/types/tiers";
import { getT } from "@/i18n/serveur";

/** Pied de page de certification du registre. */
export async function CertificationRegistre({
  certification: c,
}: {
  certification: RegistreTiers["certification"];
}) {
  const t = await getT();
  return (
    <div className="flex flex-col items-center justify-between gap-space-xs border-t border-surface-container pt-space-md font-caption text-caption text-outline md:flex-row">
      <div className="flex items-center gap-2">
        <Icon name="verified_user" size="sm" className="text-secondary" />
        <span>{t(c.texte)}</span>
      </div>
      <div className="flex items-center gap-space-md">
        <span>
          {t("Horodatage d'audit :")}{" "}
          <strong className="tabular">{c.horodatage}</strong>
        </span>
        <span>•</span>
        <span className="font-mono text-tiny">
          {t("HASH : {hash}", { hash: c.hash })}
        </span>
        <span>•</span>
        <span className="font-semibold text-primary">
          {t("Instance : {instance}", { instance: c.instance })}
        </span>
      </div>
    </div>
  );
}

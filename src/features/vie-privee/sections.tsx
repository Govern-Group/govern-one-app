import { Icon } from "@/components/ui";
import type { ViePrivee } from "@/types/vie-privee";
import { getT } from "@/i18n/serveur";

/** Bandeau de certification du registre. */
export async function CertificationDpo({
  certification: c,
}: {
  certification: ViePrivee["certification"];
}) {
  const t = await getT();
  return (
    <div className="flex flex-col items-center justify-between gap-space-md rounded-xl bg-surface-container-low p-space-xl font-caption text-caption text-outline md:flex-row">
      <div className="flex items-center gap-space-sm">
        <Icon name="verified" size="lg" className="text-primary" />
        <div className="flex flex-col">
          <span className="font-semibold text-on-surface">{t(c.titre)}</span>
          <span>{t(c.texte)}</span>
        </div>
      </div>
      <div className="flex items-center gap-space-md font-mono text-tiny">
        <div>
          <span className="text-outline uppercase">
            {t("Horodatage eIDAS :")}{" "}
          </span>
          <span className="font-semibold text-on-surface">{c.horodatage}</span>
        </div>
        <div>
          <span className="text-outline uppercase">{t("SHA-256 :")} </span>
          <span className="font-semibold text-on-surface">{c.empreinte}</span>
        </div>
      </div>
    </div>
  );
}

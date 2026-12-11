"use client";

import { useMemo } from "react";
import QRCode from "qrcode";
import { Icon } from "@/components/ui";
import { useT } from "@/i18n/client";

/** QR code dessiné dans la page : la clé ne quitte jamais le navigateur. */
function QrCode({ valeur, libelle }: { valeur: string; libelle: string }) {
  const { taille, chemin } = useMemo(() => {
    const { modules } = QRCode.create(valeur, { errorCorrectionLevel: "M" });
    let d = "";
    for (let y = 0; y < modules.size; y++)
      for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { taille: modules.size, chemin: d };
  }, [valeur]);
  const marge = 2;
  return (
    <svg
      role="img"
      aria-label={libelle}
      viewBox={`${-marge} ${-marge} ${taille + 2 * marge} ${taille + 2 * marge}`}
      shapeRendering="crispEdges"
      className="h-44 w-44 text-forest-darker"
    >
      <rect x={-marge} y={-marge} width={taille + 2 * marge} height={taille + 2 * marge} className="fill-surface-container-lowest" />
      <path d={chemin} fill="currentColor" />
    </svg>
  );
}

/** Enrôlement MFA : QR code à scanner, et la clé à saisir à la main en secours. */
export function QrEnrolement({ uri, secret }: { uri: string; secret?: string }) {
  const t = useT();
  return (
    <div className="flex flex-col items-center gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg shadow-hairline">
      <QrCode valeur={uri} libelle={t("QR code à scanner avec votre application d’authentification")} />
      <p className="flex items-center gap-space-sm text-center text-body-sm text-on-surface-variant">
        <Icon name="qr_code_scanner" size="sm" className="text-secondary" />
        {t("Scannez ce QR code avec votre application d’authentification.")}
      </p>
      {secret && (
        <details className="w-full text-body-sm">
          <summary className="cursor-pointer text-center font-medium text-secondary hover:text-primary-container">
            {t("Impossible de scanner ? Saisissez la clé")}
          </summary>
          <div className="mt-space-sm space-y-space-xs rounded-lg bg-surface-container-low p-space-md">
            <p className="tabular font-semibold break-all text-primary select-all">{secret}</p>
            <a href={uri} className="text-secondary underline">
              {t("Ouvrir dans l’application d’authentification")}
            </a>
          </div>
        </details>
      )}
    </div>
  );
}

import type { BadgeTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNombre } from "@/lib/format";
import type { Kri, StatutKri } from "@/types/risques-kri";

export const STATUT_KRI: Record<StatutKri, { libelle: string; ton: BadgeTone; icone: string; trait: string; point: string; fond: string }> = {
  alerte: { libelle: "Limite franchie", ton: "danger", icone: "error", trait: "stroke-error", point: "fill-error", fond: "bg-error" },
  vigilance: { libelle: "Vigilance", ton: "warning", icone: "warning", trait: "stroke-warning", point: "fill-warning", fond: "bg-warning" },
  normal: { libelle: "Dans la tolérance", ton: "success", icone: "check_circle", trait: "stroke-secondary", point: "fill-secondary", fond: "bg-secondary" },
  "non-mesure": { libelle: "Non mesuré", ton: "muted", icone: "hourglass_empty", trait: "stroke-outline", point: "fill-outline", fond: "bg-outline" },
};

/** Valeur d'un indicateur avec son unité (« 84 % », « 14 280 / sem. »). */
export function formatValeurKri(valeur: number, unite: string) {
  return `${formatNombre(valeur)} ${unite}`;
}

/** Libellé du sens de lecture des seuils. */
export function sensSeuil(kri: Pick<Kri, "sens">) {
  return kri.sens === "hausse" ? "≥" : "≤";
}

type CourbeProps = {
  valeurs: number[];
  kri: Pick<Kri, "sens" | "seuilVigilance" | "seuilAlerte">;
  statut: StatutKri;
  /** Grand format (tiroir de détail) : seuils libellés et points sur chaque mesure. */
  grand?: boolean;
  className?: string;
};

/** Courbe de tendance d'un indicateur avec ses lignes de vigilance et de limite. */
export function CourbeKri({ valeurs, kri, statut, grand, className }: CourbeProps) {
  const largeur = 100;
  const hauteur = grand ? 40 : 28;
  const marge = grand ? 4 : 3;
  const bornes = [...valeurs, kri.seuilVigilance, kri.seuilAlerte];
  const min = Math.min(...bornes);
  const max = Math.max(...bornes);
  const ecart = max - min || 1;
  const x = (i: number) => (valeurs.length === 1 ? largeur / 2 : (i / (valeurs.length - 1)) * largeur);
  const y = (v: number) => hauteur - marge - ((v - min) / ecart) * (hauteur - 2 * marge);
  const trace = valeurs.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ");
  const s = STATUT_KRI[statut];
  return (
    <svg viewBox={`0 0 ${largeur} ${hauteur}`} preserveAspectRatio={grand ? undefined : "none"} className={cn("block w-full overflow-visible", className)} aria-hidden="true">
      <line x1={0} x2={largeur} y1={y(kri.seuilAlerte)} y2={y(kri.seuilAlerte)} className="stroke-error/60" strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
      <line x1={0} x2={largeur} y1={y(kri.seuilVigilance)} y2={y(kri.seuilVigilance)} className="stroke-warning/60" strokeDasharray="1 2" vectorEffect="non-scaling-stroke" />
      <polyline points={trace} fill="none" className={s.trait} strokeWidth={grand ? 2.5 : 1.75} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {(grand ? valeurs : valeurs.slice(-1)).map((v, i, liste) => {
        const indice = grand ? i : valeurs.length - 1;
        const dernier = i === liste.length - 1;
        return (
          <circle
            key={indice}
            cx={x(indice)}
            cy={y(v)}
            r={grand ? (dernier ? 1.2 : 0.8) : 2.4}
            className={cn(dernier ? s.point : "fill-surface-container-lowest", !dernier && s.trait)}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}

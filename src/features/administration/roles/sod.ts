import type { DroitsModule } from "@/types/administration";
import type { DerogationSod, Droit, IdModule, MatriceRole, RegleSod, RoleRbac } from "@/types/administration-roles";

export const DROITS: { cle: Droit; libelle: string; court: string }[] = [
  { cle: "lecture", libelle: "Lecture", court: "Lect." },
  { cle: "contribution", libelle: "Contribution", court: "Contr." },
  { cle: "validation", libelle: "Validation", court: "Valid." },
  { cle: "admin", libelle: "Administration", court: "Admin" },
];

export const libelleDroit = (d: Droit) => DROITS.find((x) => x.cle === d)?.libelle ?? d;

export type ConflitSod = { regle: RegleSod; role: RoleRbac; derogation?: DerogationSod };

/** Conflits de séparation des tâches présents dans les matrices courantes (brouillons compris). */
export function detecterConflits(roles: RoleRbac[], matrices: Record<string, MatriceRole>, regles: RegleSod[], derogations: DerogationSod[]): ConflitSod[] {
  const conflits: ConflitSod[] = [];
  for (const regle of regles) {
    for (const role of roles) {
      const m = matrices[role.id] ?? role.matrice;
      const enConflit =
        regle.type === "paire"
          ? m[regle.a.module][regle.a.droit] && m[regle.b.module][regle.b.droit]
          : Boolean(role.externe) && Object.values(m).some((d) => d.contribution || d.validation || d.admin);
      if (enConflit) conflits.push({ regle, role, derogation: derogations.find((d) => d.regleId === regle.id && d.roleId === role.id) });
    }
  }
  return conflits;
}

/** Bascule un droit en respectant la hiérarchie : tout droit implique la lecture, retirer la lecture retire tout. */
export function basculerDroit(droits: DroitsModule, cle: Droit): DroitsModule {
  const active = !droits[cle];
  if (cle === "lecture") return active ? { ...droits, lecture: true } : { lecture: false, contribution: false, validation: false, admin: false };
  return { ...droits, [cle]: active, lecture: active ? true : droits.lecture };
}

/** Nombre de cases qui diffèrent entre deux matrices. */
export function ecarts(a: MatriceRole, b: MatriceRole): number {
  let n = 0;
  for (const id of Object.keys(a) as IdModule[]) for (const d of DROITS) if (a[id][d.cle] !== b[id][d.cle]) n++;
  return n;
}

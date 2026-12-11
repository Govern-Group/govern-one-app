import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getRolesPermissions } from "@/lib/api/administration-roles";
import { RolesProvider } from "@/features/administration/roles/contexte";
import { JournalDroits } from "@/features/administration/roles/journal";
import { MatriceRoleSelectionne } from "@/features/administration/roles/matrice";
import { ModaleCreationRole } from "@/features/administration/roles/modale-creation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · rôle") };
}

/** Page d’un rôle : fiche, matrice des droits et journal de ses modifications (lecture des paramètres d’URL derrière Suspense). */
async function Role({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, donnees, t] = await Promise.all([params, getRolesPermissions(), getT()]);
  const roleId = decodeURIComponent(id);
  const role = donnees.roles.find((r) => r.id === roleId);
  if (!role)
    return (
      <div className="flex flex-col items-start gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-xl">
        <p className="text-body-md text-on-surface">{t("Ce rôle n’existe pas ou n’est plus disponible.")}</p>
        <Link href="/administration/roles" className="font-semibold text-primary-container hover:text-primary">
          {t("Retour aux rôles")}
        </Link>
      </div>
    );
  return (
    <RolesProvider donnees={donnees} initial={roleId}>
      <MatriceRoleSelectionne />
      <JournalDroits roleId={roleId} />
      <ModaleCreationRole />
    </RolesProvider>
  );
}

async function Retour() {
  const t = await getT();
  return (
    <Link href="/administration/roles" className="inline-flex items-center gap-1 self-start text-label-sm font-semibold text-primary-container transition-colors hover:text-primary">
      <span className="material-symbols-outlined text-icon-sm">arrow_back</span>
      {t("Tous les rôles")}
    </Link>
  );
}

export default function Page({ params }: PageProps<"/[lang]/administration/roles/[id]">) {
  return (
    <>
      <Retour />
      <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
        <Role params={params} />
      </Suspense>
    </>
  );
}

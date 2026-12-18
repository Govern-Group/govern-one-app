import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui";
import { getRetention } from "@/lib/api/retention";
import { getIdentiteConnectee, peut } from "@/lib/api/session";
import { modeApi } from "@/lib/server/backend";
import { OngletsAdministration } from "@/features/administration/onglets";
import { VueRetention } from "@/features/administration/retention/vue-retention";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · rétention et purge") };
}

type Recherche = Promise<{ liste?: string; vue?: string }>;

/** Registre de rétention et listes de purge (`/retention/*`), selon les droits `retention.*`. */
async function Retention({ searchParams }: { searchParams: Recherche }) {
  const t = await getT();
  const [{ liste, vue }, moi] = await Promise.all([searchParams, getIdentiteConnectee()]);
  const donnees = await getRetention(liste);
  if (donnees.acces === "refuse") {
    return (
      <>
        <OngletsAdministration actif="retention" />
        <EmptyState
          icon="lock"
          title={t("Registre de rétention non consultable")}
          description={t("Il faut la permission « Consulter le registre de rétention et les listes de purge » (retention.read). Un administrateur l’ajoute à un rôle dans Rôles & permissions.")}
        />
        <Link href="/administration/roles" className="self-center text-label-md font-semibold text-primary-container hover:underline">
          {t("Ouvrir Rôles & permissions")}
        </Link>
      </>
    );
  }
  const aValider = donnees.listes?.filter((l) => l.statut === "a-valider").length ?? 0;
  return (
    <>
      <OngletsAdministration actif="retention" pastille={`${donnees.types.length} types`} />
      <VueRetention
        donnees={donnees}
        vueInitiale={vue === "listes" || liste ? "listes" : "registre"}
        aValider={aValider}
        droits={{
          gerer: peut(moi, "retention.manage"),
          approuver: peut(moi, "retention.approve"),
          valider: peut(moi, "retention.purge-validate"),
        }}
      />
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Recherche }) {
  const t = await getT();
  if (!modeApi()) {
    return (
      <>
        <OngletsAdministration actif="retention" />
        <EmptyState icon="auto_delete" title={t("Rétention & purge")} description={t("Le registre de rétention se consulte avec un compte connecté à l’API Govern One.")} />
      </>
    );
  }
  return (
    <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement du registre de rétention")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Retention searchParams={searchParams} />
    </Suspense>
  );
}

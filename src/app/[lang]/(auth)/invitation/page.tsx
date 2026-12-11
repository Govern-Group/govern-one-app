import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "../connexion/formulaire";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Activer mon compte") };
}

/** Lien d’invitation reçu par courriel (`/invitation?token=…`, 72 heures, usage unique). */
export default function Page({ searchParams }: PageProps<"/[lang]/invitation">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/invitation">["searchParams"] }) {
  const t = await getT();
  const sp = await searchParams;
  const jeton = typeof sp.token === "string" ? sp.token : "";
  if (!jeton) return <FormulaireConnexion suite="/accueil" avis={t("Lien d’invitation incomplet : ouvrez le lien reçu par courriel, ou connectez-vous.")} />;
  return <FormulaireConnexion suite="/accueil" initial={{ etape: "invitation", jeton }} />;
}

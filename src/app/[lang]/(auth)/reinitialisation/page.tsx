import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "../connexion/formulaire";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Nouveau mot de passe") };
}

/** Lien « mot de passe oublié » reçu par courriel (`/reinitialisation?token=…`, 60 minutes). */
export default function Page({ searchParams }: PageProps<"/[lang]/reinitialisation">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/reinitialisation">["searchParams"] }) {
  const t = await getT();
  const sp = await searchParams;
  const jeton = typeof sp.token === "string" ? sp.token : "";
  if (!jeton) return <FormulaireConnexion suite="/accueil" avis={t("Lien incomplet : demandez un nouveau lien avec « Mot de passe oublié ? ».")} />;
  return <FormulaireConnexion suite="/accueil" initial={{ etape: "reinitialisation", jeton }} />;
}

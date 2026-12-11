import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "./formulaire";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Connexion") };
}

export default function Page({ searchParams }: PageProps<"/[lang]/connexion">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/connexion">["searchParams"] }) {
  const sp = await searchParams;
  const suite = typeof sp.suite === "string" ? sp.suite : "/accueil";
  const avis = sp.motif === "expiree" ? "Votre session a expiré : reconnectez-vous." : sp.motif === "deconnecte" ? "Vous êtes déconnecté." : undefined;
  return <FormulaireConnexion suite={suite} avis={avis} />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "./formulaire";

export const metadata: Metadata = { title: "Connexion" };

export default function Page({ searchParams }: PageProps<"/connexion">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/connexion">["searchParams"] }) {
  const sp = await searchParams;
  const suite = typeof sp.suite === "string" ? sp.suite : "/accueil";
  const avis = sp.motif === "expiree" ? "Votre session a expiré : reconnectez-vous." : sp.motif === "deconnecte" ? "Vous êtes déconnecté." : undefined;
  return <FormulaireConnexion suite={suite} avis={avis} />;
}

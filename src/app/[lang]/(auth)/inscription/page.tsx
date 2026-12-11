import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmationInscription, FormulaireInscription } from "./formulaires";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Créer un espace Startup") };
}

/** Demande d’espace Startup ; avec `?token=…` (lien reçu par courriel), confirmation de la création. */
export default function Page({ searchParams }: PageProps<"/[lang]/inscription">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/inscription">["searchParams"] }) {
  const sp = await searchParams;
  const jeton = typeof sp.token === "string" ? sp.token : "";
  return jeton ? <ConfirmationInscription jeton={jeton} /> : <FormulaireInscription />;
}

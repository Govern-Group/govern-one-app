import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Risques — fiche détaillée" };

export default function Page() {
  return <EcranAImplementer titre="Risques — fiche détaillée" maquette="design/screens/risques-fiche" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Contrôle interne — plan de tests" };

export default function Page() {
  return <EcranAImplementer titre="Contrôle interne — plan de tests" maquette="design/screens/controle-interne-tests" />;
}

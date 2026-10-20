import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Contrôle interne — matrice risques-contrôles" };

export default function Page() {
  return <EcranAImplementer titre="Contrôle interne — matrice risques-contrôles" maquette="design/screens/controle-interne-matrice" />;
}

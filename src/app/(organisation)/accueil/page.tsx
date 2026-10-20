import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function Page() {
  return <EcranAImplementer titre="Tableau de bord" maquette="design/screens/tableau-de-bord" />;
}

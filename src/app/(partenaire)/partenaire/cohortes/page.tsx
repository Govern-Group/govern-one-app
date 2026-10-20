import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Partenaire — pilotage de cohorte" };

export default function Page() {
  return <EcranAImplementer titre="Partenaire — pilotage de cohorte" maquette="design/screens/partenaire-cohortes" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Risques — registre" };

export default function Page() {
  return <EcranAImplementer titre="Risques — registre" maquette="design/screens/risques-registre" />;
}

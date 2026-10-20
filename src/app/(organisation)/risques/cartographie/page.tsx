import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Risques — cartographie" };

export default function Page() {
  return <EcranAImplementer titre="Risques — cartographie" maquette="design/screens/risques-cartographie" />;
}

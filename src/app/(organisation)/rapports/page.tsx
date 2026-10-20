import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Rapports" };

export default function Page() {
  return <EcranAImplementer titre="Rapports" maquette="design/screens/rapports" />;
}

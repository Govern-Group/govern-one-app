import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Gouvernance — politiques" };

export default function Page() {
  return <EcranAImplementer titre="Gouvernance — politiques" maquette="design/screens/gouvernance-politiques" />;
}

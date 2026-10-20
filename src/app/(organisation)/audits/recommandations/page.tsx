import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Audits — recommandations" };

export default function Page() {
  return <EcranAImplementer titre="Audits — recommandations" maquette="design/screens/audits-recommandations" />;
}

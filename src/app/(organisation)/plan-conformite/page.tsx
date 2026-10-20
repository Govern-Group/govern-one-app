import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Plan de conformité" };

export default function Page() {
  return <EcranAImplementer titre="Plan de conformité" maquette="design/screens/plan-conformite" />;
}

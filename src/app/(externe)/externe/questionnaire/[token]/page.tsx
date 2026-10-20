import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Questionnaire tiers" };

export default function Page() {
  return <EcranAImplementer titre="Questionnaire tiers" maquette="design/screens/externe-questionnaire" />;
}

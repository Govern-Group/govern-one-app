import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Govern AI" };

export default function Page() {
  return <EcranAImplementer titre="Govern AI" maquette="design/screens/govern-ai" />;
}

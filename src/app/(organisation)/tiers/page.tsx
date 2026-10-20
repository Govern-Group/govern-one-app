import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Tiers" };

export default function Page() {
  return <EcranAImplementer titre="Tiers" maquette="design/screens/tiers" />;
}

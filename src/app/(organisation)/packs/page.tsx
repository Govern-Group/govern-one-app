import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Packs réglementaires" };

export default function Page() {
  return <EcranAImplementer titre="Packs réglementaires" maquette="design/screens/packs-catalogue" />;
}

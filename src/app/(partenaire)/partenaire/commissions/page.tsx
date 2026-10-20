import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Partenaire — commissions" };

export default function Page() {
  return <EcranAImplementer titre="Partenaire — commissions" maquette="design/screens/partenaire-commissions" />;
}

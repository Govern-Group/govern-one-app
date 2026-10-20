import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Preuves & documents" };

export default function Page() {
  return <EcranAImplementer titre="Preuves & documents" maquette="design/screens/preuves-documents" />;
}

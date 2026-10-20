import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Mes actions" };

export default function Page() {
  return <EcranAImplementer titre="Mes actions" maquette="design/screens/mes-actions" />;
}

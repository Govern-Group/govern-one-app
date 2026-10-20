import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Canal de signalement" };

export default function Page() {
  return <EcranAImplementer titre="Canal de signalement" maquette="design/screens/externe-signalement" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Anti-corruption — signalements" };

export default function Page() {
  return <EcranAImplementer titre="Anti-corruption — signalements" maquette="design/screens/anti-corruption-signalements" />;
}

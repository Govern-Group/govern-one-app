import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Anti-corruption — déclarations" };

export default function Page() {
  return <EcranAImplementer titre="Anti-corruption — déclarations" maquette="design/screens/anti-corruption-declarations" />;
}

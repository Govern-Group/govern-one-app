import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Audits — mission et constats" };

export default function Page() {
  return <EcranAImplementer titre="Audits — mission et constats" maquette="design/screens/audits-mission" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Administration — utilisateurs" };

export default function Page() {
  return <EcranAImplementer titre="Administration — utilisateurs" maquette="design/screens/administration-utilisateurs" />;
}

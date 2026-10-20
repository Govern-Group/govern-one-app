import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Administration — sécurité" };

export default function Page() {
  return <EcranAImplementer titre="Administration — sécurité" maquette="design/screens/administration-securite" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Vie privée" };

export default function Page() {
  return <EcranAImplementer titre="Vie privée" maquette="design/screens/vie-privee" />;
}

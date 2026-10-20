import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Startup Edition — accueil" };

export default function Page() {
  return <EcranAImplementer titre="Startup Edition — accueil" maquette="design/screens/startup-accueil" />;
}

import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Startup Edition — passeport" };

export default function Page() {
  return <EcranAImplementer titre="Startup Edition — passeport" maquette="design/screens/startup-passeport" />;
}

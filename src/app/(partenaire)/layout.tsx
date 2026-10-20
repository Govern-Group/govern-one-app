import { PartenaireShell } from "@/components/layout/partenaire-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PartenaireShell>{children}</PartenaireShell>;
}

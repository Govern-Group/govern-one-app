import { OrganisationShell } from "@/components/layout/organisation-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <OrganisationShell>{children}</OrganisationShell>;
}

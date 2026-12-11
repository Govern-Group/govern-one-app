import { Suspense } from "react";
import { BandeauModePlateforme } from "@/components/layout/bandeau-mode";
import { OrganisationShell } from "@/components/layout/organisation-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <OrganisationShell>
      <Suspense fallback={null}>
        <BandeauModePlateforme />
      </Suspense>
      {children}
    </OrganisationShell>
  );
}

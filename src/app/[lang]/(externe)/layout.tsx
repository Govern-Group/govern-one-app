import { ExterneShell } from "@/components/layout/externe-shell";

/** Cadre des pages externes sécurisées, sans navigation applicative. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ExterneShell>{children}</ExterneShell>;
}

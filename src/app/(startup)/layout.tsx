import { StartupShell } from "@/components/layout/startup-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <StartupShell>{children}</StartupShell>;
}

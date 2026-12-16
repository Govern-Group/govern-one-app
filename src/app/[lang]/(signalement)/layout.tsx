import { ToastProvider } from "@/components/ui";

/** Canal public de signalement : la page porte elle-même son en-tête et son pied de page (sans cadre Govern One). */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

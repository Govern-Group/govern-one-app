/** Cadre plein écran, sans navigation principale. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen">{children}</main>;
}

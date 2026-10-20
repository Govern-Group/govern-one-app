import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-space-lg">
      <h1 className="text-headline-lg">Page introuvable</h1>
      <Link href="/" className="text-forest underline">Retour à l’accueil</Link>
    </main>
  );
}

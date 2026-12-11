import Link from "next/link";
import { getT } from "@/i18n/serveur";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-space-lg">
      <h1 className="text-headline-lg">{t("Page introuvable")}</h1>
      <Link href="/" className="text-forest underline">
        {t("Retour à l’accueil")}
      </Link>
    </main>
  );
}

import Image from "next/image";
import { cn } from "@/lib/cn";

/* Logo Govern One, en trois versions :
   - « symbole » : le bouclier seul (barre repliée, petites tailles) ;
   - « horizontal » : bouclier + « Govern one », sans slogan (barres latérales, en-têtes) ;
   - « complet » : avec le slogan « GRC Excellence – Africa & International » (connexion, pages publiques).
   Le logo garde son bleu d’origine ; il ne se recolore pas. La hauteur se règle par `className` (h-*), qui remplace la hauteur par défaut. */

const BOUCLIER = { src: "/images/logo/bouclier.png", width: 142, height: 160 };
const TEXTE = { src: "/images/logo/govern-one.png", width: 660, height: 95 };
const COMPLET = { src: "/images/logo/logo-complet.png", width: 847, height: 182 };

/** Bouclier seul. */
export function LogoSymbole({ className, decoratif = false }: { className?: string; decoratif?: boolean }) {
  return <Image {...BOUCLIER} alt={decoratif ? "" : "Govern One"} className={cn("w-auto shrink-0", className ?? "h-8")} priority />;
}

/** Mot « Govern one » seul, à placer à côté du bouclier (qui porte le nom accessible). */
export function LogoTexte({ className }: { className?: string }) {
  return <Image {...TEXTE} alt="" className={cn("w-auto", className ?? "h-4")} priority />;
}

/** Bouclier + « Govern one ». `masqueTexte` masque le mot (barre latérale repliée). */
export function LogoHorizontal({ className, taille = "md", masqueTexte }: { className?: string; taille?: "sm" | "md"; masqueTexte?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoSymbole className={taille === "sm" ? "h-7" : "h-8"} />
      <LogoTexte className={cn(taille === "sm" ? "h-3.5" : "h-4.5", masqueTexte)} />
    </span>
  );
}

/** Logo complet avec slogan (largeur minimale 200 px). */
export function LogoComplet({ className }: { className?: string }) {
  return <Image {...COMPLET} alt="Govern One — GRC Excellence, Africa & International" className={cn("h-auto max-w-full", className ?? "w-70")} priority />;
}

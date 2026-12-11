import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Segment } from "@/types/govern-ai";
import { useT } from "@/i18n/client";

const CODE = "rounded-lg px-1.5 py-0.5 font-mono text-caption";

/** Texte enrichi d'une réponse : passages en gras et références Govern One cliquables. `sombre` : sur fond foncé. */
export function Segments({ segments, sombre }: { segments: Segment[]; sombre?: boolean }) {
  const t = useT();
  return segments.map((s, i) => {
    if (s.style === "fort") {
      return (
        <strong key={i} className={cn("font-semibold", sombre ? "text-secondary-fixed" : "text-forest-darker")}>
          {t(s.texte)}
        </strong>
      );
    }
    if (s.style === "code") {
      return s.href ? (
        <Link key={i} href={s.href} className={cn(CODE, "font-semibold hover:underline", sombre ? "bg-secondary-fixed text-forest-darker" : "bg-forest-tint text-primary-container")}>
          {t(s.texte)}
        </Link>
      ) : (
        <code key={i} className={cn(CODE, sombre ? "bg-forest-dark text-on-primary" : "bg-surface-container text-on-surface")}>
          {s.texte}
        </code>
      );
    }
    return <span key={i}>{t(s.texte)}</span>;
  });
}

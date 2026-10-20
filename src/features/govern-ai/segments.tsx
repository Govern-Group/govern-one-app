import Link from "next/link";
import type { Segment } from "@/types/govern-ai";

const CODE = "rounded bg-surface-container-highest px-1 py-0.5 font-mono text-caption";

/** Texte enrichi d'une réponse : passages en gras et références Govern One cliquables. */
export function Segments({ segments }: { segments: Segment[] }) {
  return segments.map((s, i) => {
    if (s.style === "fort") {
      return (
        <strong key={i} className="font-bold underline decoration-secondary">
          {s.texte}
        </strong>
      );
    }
    if (s.style === "code") {
      return s.href ? (
        <Link key={i} href={s.href} className={`${CODE} text-primary hover:underline`}>
          {s.texte}
        </Link>
      ) : (
        <code key={i} className={CODE}>
          {s.texte}
        </code>
      );
    }
    return <span key={i}>{s.texte}</span>;
  });
}

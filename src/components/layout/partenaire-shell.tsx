import Link from "next/link";

const NAVIGATION = [
  {
    "titre": "",
    "liens": [
      {
        "href": "/partenaire/cohortes",
        "label": "Cohortes"
      },
      {
        "href": "/partenaire/commissions",
        "label": "Commissions"
      }
    ]
  }
];

/**
 * Cadre provisoire ((partenaire)). À remplacer par la barre latérale et la barre
 * du haut des maquettes Stitch (voir design/screens).
 */
export function PartenaireShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 w-[240px] overflow-y-auto bg-surface-container-lowest text-on-surface border-r border-line">
        <div className="flex h-16 items-center gap-space-sm px-space-lg">
          <span className="text-headline-sm">Govern One</span>
        </div>
        <nav className="space-y-space-md px-space-sm py-space-md">
          {NAVIGATION.map((section, i) => (
            <div key={i}>
              {section.titre && (
                <p className="px-space-md py-1 text-caption uppercase text-on-surface-variant">{section.titre}</p>
              )}
              {section.liens.map((lien) => (
                <Link
                  key={lien.href}
                  href={lien.href}
                  className="block rounded-xl px-space-md py-1.5 text-body-sm hover:bg-surface-container-high"
                >
                  {lien.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="ml-[240px] flex-1">{children}</main>
    </div>
  );
}

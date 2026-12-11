import { type ReactNode, Suspense } from "react";
import type { LectureModule } from "@/lib/api/module";
import { EnTeteModule } from "./blocs-module";
import { ModuleIndisponible } from "./module-indisponible";

type Props<T> = {
  /** Nom du module, pour l’état « non inclus dans votre Édition » (ex. : « L’Audit interne »). */
  module: string;
  titre: string;
  sous: string;
  onglets?: { href: string; libelle: string }[];
  actif?: string;
  charger: () => Promise<LectureModule<T>>;
  rendu: (donnees: T) => ReactNode;
};

async function Contenu<T>({
  module,
  charger,
  rendu,
}: Pick<Props<T>, "module" | "charger" | "rendu">) {
  const lecture = await charger();
  if (!lecture.ok)
    return (
      <ModuleIndisponible
        module={module}
        horsEdition={lecture.horsEdition}
        message={lecture.message}
      />
    );
  return <>{rendu(lecture.donnees)}</>;
}

/** Écran réel d’un module : en-tête et onglets, puis données lues derrière Suspense (ou état hors Édition). */
export function ModuleApi<T>({
  module,
  titre,
  sous,
  onglets = [],
  actif = "",
  charger,
  rendu,
}: Props<T>) {
  return (
    <>
      <EnTeteModule titre={titre} sous={sous} onglets={onglets} actif={actif} />
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="h-96 animate-pulse rounded-lg bg-surface-container"
          />
        }
      >
        <Contenu module={module} charger={charger} rendu={rendu} />
      </Suspense>
    </>
  );
}

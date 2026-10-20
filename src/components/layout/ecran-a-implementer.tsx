type Props = {
  titre: string;
  maquette: string;
};

/**
 * Écran temporaire : à remplacer par l'implémentation de la maquette Stitch.
 * Référence visuelle : design/screens/<slug>/screen.png
 * Référence structurelle : design/screens/<slug>/code.html
 */
export function EcranAImplementer({ titre, maquette }: Props) {
  return (
    <section className="p-margin-desktop">
      <h1 className="text-headline-lg text-on-surface">{titre}</h1>
      <div className="mt-space-lg rounded-xl border border-line bg-surface-container-lowest p-space-2xl">
        <p className="text-body-md text-ink-muted">
          Écran à implémenter. Maquette de référence :
        </p>
        <code className="mt-space-sm block text-body-sm text-forest">{maquette}</code>
      </div>
    </section>
  );
}

/** Squelette de page pendant le chargement : la mise en page ne saute pas quand le contenu arrive. */
export function PageSkeleton() {
  const block = "animate-pulse rounded-2xl bg-surface-2";
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className={`${block} h-4 w-32`} />
      <div className={`${block} mt-3 h-8 w-64 max-w-full`} />
      <div className={`${block} mt-8 h-40`} />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className={`${block} h-24`} />
        <div className={`${block} h-24`} />
      </div>
    </div>
  );
}

/** Squelette d'une grille de cartes, sous un en-tête déjà affiché (onglets, titre). */
export function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-live="polite" className="grid gap-4 sm:grid-cols-2">
      <span className="sr-only">Chargement…</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-56 animate-pulse rounded-3xl bg-surface-2" />
      ))}
    </div>
  );
}

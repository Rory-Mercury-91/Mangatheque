/** Clés des blocs réordonnables de la fiche lecture. */
export const WORK_SECTION_ORDER = [
  "synopsis",
  "reading",
  "costs",
  "release",
  "references",
  "relations",
  "gallery",
  "recommendations",
  "archive",
] as const;

/** Clés des blocs réordonnables de la fiche animé. */
export const ANIME_SECTION_ORDER = [
  "synopsis",
  "watch",
  "references",
  "streaming",
  "gallery",
  "relations",
  "recommendations",
] as const;

export type WorkSectionKey = (typeof WORK_SECTION_ORDER)[number];
export type AnimeSectionKey = (typeof ANIME_SECTION_ORDER)[number];

export const WORK_SECTION_LABELS: Record<WorkSectionKey, string> = {
  synopsis: "Synopsis",
  reading: "Ma lecture",
  costs: "Coûts",
  release: "Parution",
  references: "Références",
  relations: "Relations",
  gallery: "Galerie",
  recommendations: "Recommandations",
  archive: "Archive locale",
};

export const ANIME_SECTION_LABELS: Record<AnimeSectionKey, string> = {
  synopsis: "Synopsis",
  watch: "Mon suivi",
  references: "Références",
  streaming: "Streaming",
  gallery: "Galerie",
  relations: "Relations",
  recommendations: "Recommandations",
};

/** Ancres DOM des blocs lecture, dans l'ordre par défaut. */
export const WORK_SECTION_DOM_IDS: Record<WorkSectionKey, string> = {
  synopsis: "work-detail-synopsis",
  reading: "work-detail-reading",
  costs: "work-detail-costs",
  release: "work-detail-release",
  references: "work-detail-references",
  relations: "work-detail-relations",
  gallery: "work-detail-gallery",
  recommendations: "work-detail-recommendations",
  archive: "work-detail-archive",
};

/** Ancres DOM des blocs animé, dans l'ordre par défaut. */
export const ANIME_SECTION_DOM_IDS: Record<AnimeSectionKey, string> = {
  synopsis: "anime-detail-synopsis",
  watch: "anime-detail-watch",
  references: "anime-detail-references",
  streaming: "anime-detail-streaming",
  gallery: "anime-detail-gallery",
  relations: "anime-detail-relations",
  recommendations: "anime-detail-recommendations",
};

/**
 * @description Complète un ordre enregistré avec les clés connues, sans doublon.
 * @param fallback - Ordre par défaut du type de fiche.
 * @param raw - Valeur lue en base (tableau ou autre).
 * @returns Ordre utilisable, clés inconnues ignorées.
 */
export function normalizeSectionOrder<T extends string>(
  fallback: readonly T[],
  raw: unknown,
): T[] {
  const allowed = new Set<string>(fallback);
  const next: T[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (
        typeof item === "string" &&
        allowed.has(item) &&
        !next.includes(item as T)
      ) {
        next.push(item as T);
      }
    }
  }
  for (const key of fallback) {
    if (!next.includes(key)) {
      next.push(key);
    }
  }
  return next;
}

/**
 * @description Décale une section d'un cran vers le haut ou le bas.
 * @param order - Ordre courant.
 * @param key - Section à déplacer.
 * @param direction - -1 vers le haut, 1 vers le bas.
 * @returns Le même tableau si le déplacement est impossible.
 */
export function moveSection<T extends string>(
  order: readonly T[],
  key: T,
  direction: -1 | 1,
): readonly T[] {
  const index = order.indexOf(key);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= order.length) {
    return order;
  }
  const next = [...order];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

/**
 * @description Indique si l'ordre affiché diffère de l'ordre par défaut.
 */
export function isCustomSectionOrder<T extends string>(
  order: readonly T[],
  fallback: readonly T[],
): boolean {
  return order.length !== fallback.length || order.some((key, i) => key !== fallback[i]);
}

/**
 * @description Trie les raccourcis de fiche selon l'ordre enregistré.
 * @param items - Entrées déjà filtrées (sections présentes).
 * @param order - Clés de section.
 * @param domIdByKey - Ancre DOM de chaque clé.
 */
export function sortBySectionOrder<T extends { id: string }>(
  items: readonly T[],
  order: readonly string[],
  domIdByKey: Record<string, string>,
): T[] {
  const rank = new Map<string, number>();
  order.forEach((key, index) => {
    const domId = domIdByKey[key];
    if (domId) {
      rank.set(domId, index);
    }
  });
  return [...items].sort(
    (a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999),
  );
}

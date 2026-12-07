const VOLUME_VIEW_STORAGE_KEY = "mangatheque:work-detail-volume-view";
const VOLUME_COLLAPSED_STORAGE_KEY = "mangatheque:work-detail-volumes-collapsed";
const VOLUME_ORDER_STORAGE_KEY = "mangatheque:work-detail-volumes-order";

/** Ordre d'affichage des tomes : le premier en haut, ou l'inverse. */
export type WorkDetailVolumeOrder = "asc" | "desc";

export type WorkDetailVolumeViewMode = "grid" | "list";

/**
 * @description Lit la préférence d'affichage tomes (grille ou liste).
 */
export function readWorkDetailVolumeViewMode(): WorkDetailVolumeViewMode {
  try {
    const raw = localStorage.getItem(VOLUME_VIEW_STORAGE_KEY);
    return raw === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}

/**
 * @description Enregistre la préférence d'affichage tomes.
 * @param mode - Mode grille ou liste.
 */
export function persistWorkDetailVolumeViewMode(
  mode: WorkDetailVolumeViewMode,
): void {
  try {
    localStorage.setItem(VOLUME_VIEW_STORAGE_KEY, mode);
  } catch {
    // Ignoré si stockage indisponible
  }
}

/**
 * @description Lit si la grille de tomes est repliée.
 */
export function readWorkDetailVolumesCollapsed(): boolean {
  try {
    return localStorage.getItem(VOLUME_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * @description Mémorise le repli de la grille de tomes.
 * @param collapsed - True pour masquer les cartes.
 */
export function persistWorkDetailVolumesCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(VOLUME_COLLAPSED_STORAGE_KEY, collapsed ? "1" : "0");
  } catch {
    // Ignoré si stockage indisponible
  }
}

/**
 * @description Lit l'ordre des tomes (premier en haut par défaut).
 */
export function readWorkDetailVolumeOrder(): WorkDetailVolumeOrder {
  try {
    return localStorage.getItem(VOLUME_ORDER_STORAGE_KEY) === "desc"
      ? "desc"
      : "asc";
  } catch {
    return "asc";
  }
}

/**
 * @description Mémorise l'ordre des tomes.
 * @param order - `asc` : premier en haut ; `desc` : dernier en haut.
 */
export function persistWorkDetailVolumeOrder(order: WorkDetailVolumeOrder): void {
  try {
    localStorage.setItem(VOLUME_ORDER_STORAGE_KEY, order);
  } catch {
    // Ignoré si stockage indisponible
  }
}

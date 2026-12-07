import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  ANIME_SECTION_ORDER,
  moveSection,
  WORK_SECTION_ORDER,
  type AnimeSectionKey,
  type WorkSectionKey,
} from "@/features/detailLayout/detailSectionOrder";
import {
  defaultDetailSectionOrders,
  fetchDetailSectionOrders,
  publishDetailSectionOrders,
  readCachedDetailSectionOrders,
  saveDetailSectionOrders,
  type DetailSectionOrders,
} from "@/services/detailLayoutPreferenceService";
import { resolveErrorMessage } from "@/utils/errorMessage";

export interface DetailSectionOrderState {
  workOrder: readonly WorkSectionKey[];
  animeOrder: readonly AnimeSectionKey[];
  loaded: boolean;
  saving: boolean;
  error: string | null;
  moveWorkSection: (key: WorkSectionKey, direction: -1 | 1) => void;
  moveAnimeSection: (key: AnimeSectionKey, direction: -1 | 1) => void;
  resetWorkOrder: () => void;
  resetAnimeOrder: () => void;
}

/**
 * @description Ordre des blocs de fiche, chargé et enregistré sur le profil.
 */
export function useDetailSectionOrder(): DetailSectionOrderState {
  const { session } = useAuth();
  const [orders, setOrders] = useState<DetailSectionOrders>(
    () => readCachedDetailSectionOrders() ?? defaultDetailSectionOrders(),
  );
  const [loaded, setLoaded] = useState(
    () => readCachedDetailSectionOrders() != null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      const defaults = defaultDetailSectionOrders();
      setOrders(defaults);
      publishDetailSectionOrders(defaults);
      setLoaded(true);
      return;
    }

    let cancelled = false;
    if (!readCachedDetailSectionOrders()) {
      setLoaded(false);
    }

    void fetchDetailSectionOrders()
      .then((next) => {
        if (!cancelled) {
          setOrders(next);
          setError(null);
        }
      })
      .catch((err) => {
        const message = resolveErrorMessage(err, "Chargement impossible.");
        console.error("Ordre des fiches :", message);
        if (!cancelled) {
          setError(message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session?.user.id]);

  const persist = useCallback(async (next: DetailSectionOrders, previous: DetailSectionOrders) => {
    setOrders(next);
    publishDetailSectionOrders(next);
    setSaving(true);
    setError(null);
    try {
      await saveDetailSectionOrders(next);
    } catch (err) {
      setOrders(previous);
      publishDetailSectionOrders(previous);
      setError(resolveErrorMessage(err, "Enregistrement impossible."));
    } finally {
      setSaving(false);
    }
  }, []);

  const moveWorkSection = useCallback(
    (key: WorkSectionKey, direction: -1 | 1) => {
      const nextWork = moveSection(orders.work, key, direction);
      if (nextWork === orders.work) {
        return;
      }
      void persist({ ...orders, work: [...nextWork] }, orders);
    },
    [orders, persist],
  );

  const moveAnimeSection = useCallback(
    (key: AnimeSectionKey, direction: -1 | 1) => {
      const nextAnime = moveSection(orders.anime, key, direction);
      if (nextAnime === orders.anime) {
        return;
      }
      void persist({ ...orders, anime: [...nextAnime] }, orders);
    },
    [orders, persist],
  );

  const resetWorkOrder = useCallback(() => {
    if (orders.work.every((key, index) => key === WORK_SECTION_ORDER[index])) {
      return;
    }
    void persist({ ...orders, work: [...WORK_SECTION_ORDER] }, orders);
  }, [orders, persist]);

  const resetAnimeOrder = useCallback(() => {
    if (orders.anime.every((key, index) => key === ANIME_SECTION_ORDER[index])) {
      return;
    }
    void persist({ ...orders, anime: [...ANIME_SECTION_ORDER] }, orders);
  }, [orders, persist]);

  return {
    workOrder: orders.work,
    animeOrder: orders.anime,
    loaded,
    saving,
    error,
    moveWorkSection,
    moveAnimeSection,
    resetWorkOrder,
    resetAnimeOrder,
  };
}

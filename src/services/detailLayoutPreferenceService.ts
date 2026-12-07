import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  ANIME_SECTION_ORDER,
  normalizeSectionOrder,
  WORK_SECTION_ORDER,
  type AnimeSectionKey,
  type WorkSectionKey,
} from "@/features/detailLayout/detailSectionOrder";

export interface DetailSectionOrders {
  work: WorkSectionKey[];
  anime: AnimeSectionKey[];
}

let cachedOrders: DetailSectionOrders | null = null;

/**
 * @description Ordre par défaut des deux fiches.
 */
export function defaultDetailSectionOrders(): DetailSectionOrders {
  return {
    work: [...WORK_SECTION_ORDER],
    anime: [...ANIME_SECTION_ORDER],
  };
}

/**
 * @description Dernier ordre connu dans cette session (évite un flash au changement de page).
 */
export function readCachedDetailSectionOrders(): DetailSectionOrders | null {
  return cachedOrders;
}

/**
 * @description Mémorise l'ordre pour les prochaines fiches ouvertes.
 */
export function publishDetailSectionOrders(orders: DetailSectionOrders): void {
  cachedOrders = orders;
}

/**
 * @description Interprète la colonne JSON du profil.
 * @param raw - Valeur Supabase (objet, chaîne ou vide).
 */
export function parseDetailSectionOrders(raw: unknown): DetailSectionOrders {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw) as unknown;
    } catch {
      value = null;
    }
  }
  const record =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  return {
    work: normalizeSectionOrder(WORK_SECTION_ORDER, record.work),
    anime: normalizeSectionOrder(ANIME_SECTION_ORDER, record.anime),
  };
}

/**
 * @description Charge l'ordre des fiches du compte connecté.
 * @returns L'ordre par défaut si aucun réglage n'est enregistré.
 * @throws Si la session ou la lecture du profil échoue.
 */
export async function fetchDetailSectionOrders(): Promise<DetailSectionOrders> {
  const supabase = getSupabaseClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    throw new Error(`Session utilisateur : ${userError.message}`);
  }
  const userId = userData.user?.id;
  if (!userId) {
    return defaultDetailSectionOrders();
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("detail_section_orders")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Ordre des fiches : ${error.message}`);
  }

  const orders = parseDetailSectionOrders(data?.detail_section_orders);
  publishDetailSectionOrders(orders);
  return orders;
}

/**
 * @description Enregistre l'ordre des fiches lecture et animé sur le profil.
 * @param orders - Ordres complets des deux fiches.
 * @throws Si la session est absente ou si l'écriture échoue.
 */
export async function saveDetailSectionOrders(
  orders: DetailSectionOrders,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    throw new Error(`Session utilisateur : ${userError.message}`);
  }
  const userId = userData.user?.id;
  if (!userId) {
    throw new Error("Session expirée — reconnectez-vous.");
  }

  const payload = {
    work: normalizeSectionOrder(WORK_SECTION_ORDER, orders.work),
    anime: normalizeSectionOrder(ANIME_SECTION_ORDER, orders.anime),
  };

  const { error } = await supabase
    .from("profiles")
    .update({ detail_section_orders: payload })
    .eq("id", userId);

  if (error) {
    throw new Error(`Enregistrement de l'ordre des fiches : ${error.message}`);
  }

  publishDetailSectionOrders(payload);
}

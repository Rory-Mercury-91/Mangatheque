/**
 * @description Normalise un fragment de numéro de tome (URL ou texte Nautiljon).
 * @param raw - Ex. « 1.5 », « 1,5 », « 1-5 » (slug intercalaire).
 */
export function normalizeVolumeNumberToken(raw: string | null | undefined): number | null {
  if (raw == null || String(raw).trim() === "") {
    return null;
  }

  let token = String(raw).trim().replace(",", ".");

  if (/^\d+-\d+$/.test(token) && !token.includes(".")) {
    const [whole, fraction] = token.split("-");
    if (fraction.length <= 2) {
      token = `${whole}.${fraction}`;
    }
  } else {
    token = token.replace(/_/g, ".");
  }

  const value = Number(token);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }

  return Math.round(value * 100) / 100;
}

/**
 * @description Parse un numéro de tome depuis un libellé « Vol. 1.5 ».
 */
export function parseVolumeNumberFromText(text: string): number | null {
  const raw = text.trim();
  const match = raw.match(/(?:^|\s)vol\.?\s*(\d+(?:[.,]\d+)?)/i);
  if (!match) {
    return null;
  }
  return normalizeVolumeNumberToken(match[1]);
}

/** Variante d'un tome Nautiljon (simple par défaut). */
export type NautiljonVolumeVariant = "simple" | "collector" | "special" | "coffret";

/**
 * @description Classe un lien ou un libellé Nautiljon.
 * Collector, coffret, jaquette et spécial ne sont pas l'édition simple.
 * @param href - URL du tome, éventuellement encodée.
 * @param label - Titre ou libellé affiché.
 */
export function classifyNautiljonVolumeVariant(
  href: string,
  label = "",
): NautiljonVolumeVariant {
  let decoded = href;
  try {
    decoded = decodeURIComponent(href.replace(/\+/g, " "));
  } catch {
    decoded = href.replace(/\+/g, " ");
  }
  const volumeSlug = decoded.match(/\/volume-([^?#]+)/i)?.[1] ?? "";
  const afterVolumeNumber = label.replace(
    /^[\s\S]*?\bvol\.?\s*\d+(?:[.,]\d+)?/i,
    "",
  );
  const blob = `${volumeSlug} ${afterVolumeNumber || label}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (/jaquette|alternative|special|limitee|deluxe|prestige/.test(blob)) {
    return "special";
  }
  if (/collector/.test(blob)) {
    return "collector";
  }
  if (/coffret/.test(blob)) {
    return "coffret";
  }
  return "simple";
}

/**
 * @description Parse un numéro de tome depuis une URL volume Nautiljon.
 * Gère le format classique (`volume-7,id`) et les collectors
 * (`volume-vol.+14+-+Édition+collector,id`).
 */
export function parseVolumeNumberFromHref(href: string): number | null {
  const decoded = decodeURIComponent(href.replace(/\+/g, " "));

  const volEncoded = href.match(/\/volume-vol\.\+(\d+(?:[.,]\d+)?)/i);
  if (volEncoded) {
    return normalizeVolumeNumberToken(volEncoded[1]);
  }

  const volDecoded = decoded.match(/\/volume-vol\.\s*(\d+(?:[.,]\d+)?)/i);
  if (volDecoded) {
    return normalizeVolumeNumberToken(volDecoded[1]);
  }

  const standard = href.match(/\/volume-(\d+(?:[._-]\d+)?),/i);
  if (standard) {
    return normalizeVolumeNumberToken(standard[1]);
  }

  return null;
}

/**
 * @description Affiche un numéro de tome (7 vs 1.5).
 */
export function formatVolumeNumberDisplay(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return String(value);
}

/**
 * @description Parse la saisie utilisateur dans le formulaire tome.
 */
export function parseVolumeNumberInput(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (!trimmed) {
    return null;
  }
  return normalizeVolumeNumberToken(trimmed);
}

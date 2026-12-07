import type { ScrapePayloadV1 } from "@/types/database";
import { absolutizeNautiljonUrl } from "@/utils/nautiljonSearchParser";
import { normalizeCoverImageUrl } from "@/utils/coverUrl";
import { findNautiljonMetaChunk } from "@/utils/nautiljonFicheMeta";
import { classifyNautiljonVolumeVariant } from "@/utils/volumeNumber";

export { extractFicheFactChunk } from "@/utils/nautiljonFicheMeta";

type VolumeRow = NonNullable<ScrapePayloadV1["volumes"]>[number];

/**
 * @description Convertit une date VF Nautiljon en ISO YYYY-MM-DD.
 */
export function nautiljonDateToIso(raw: string): string | null {
  const trimmed = raw.trim();
  const slash = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    return `${slash[3]}-${slash[2].padStart(2, "0")}-${slash[1].padStart(2, "0")}`;
  }

  const monthsFr: Record<string, string> = {
    janvier: "01",
    fevrier: "02",
    mars: "03",
    avril: "04",
    mai: "05",
    juin: "06",
    juillet: "07",
    aout: "08",
    septembre: "09",
    octobre: "10",
    novembre: "11",
    decembre: "12",
  };
  const fr = trimmed.match(/^(\d{1,2})\s+([a-zéûôîàùç]+)\s+(\d{4})$/i);
  if (fr) {
    const monthKey = fr[2]
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    const month = monthsFr[monthKey];
    if (month) {
      return `${fr[3]}-${month}-${fr[1].padStart(2, "0")}`;
    }
  }
  return null;
}

/**
 * @description Extrait la date de parution VF dans un bloc texte.
 */
export function extractReleaseDateVfFromText(text: string): string | null {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return null;

  const vfMatch = normalized.match(
    /(?:Date de parution|Parution)\s*VF\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}\s+[a-zéûôîàùç]+?\s+\d{4})/i,
  );
  if (vfMatch?.[1]) return nautiljonDateToIso(vfMatch[1]);

  const genericMatch = normalized.match(
    /(?:Date de parution|Parution)\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}\s+[a-zéûôîàùç]+?\s+\d{4})/i,
  );
  if (genericMatch?.[1] && genericMatch.index != null) {
    const labelSlice = normalized.slice(
      Math.max(0, genericMatch.index - 5),
      genericMatch.index + 20,
    );
    if (!/VO/i.test(labelSlice)) {
      return nautiljonDateToIso(genericMatch[1]);
    }
  }

  const bare = normalized.match(
    /(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}\s+[a-zéûôîàùç]+?\s+\d{4})/i,
  );
  return bare?.[1] ? nautiljonDateToIso(bare[1]) : null;
}

/**
 * @description Date du jour en ISO (local).
 */
function todayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * @description Indique si une date ISO est déjà sortie (ou absente = on conserve).
 */
export function isNautiljonVolumeReleased(releaseDate?: string | null): boolean {
  const iso = releaseDate?.trim();
  if (!iso) return true;
  return iso <= todayIsoLocal();
}

/**
 * @description Parse un prix euros (« 7,20 » / « 7.20 € »).
 */
export function parseNautiljonPriceEur(
  raw: string | null | undefined,
): number | null {
  if (!raw) return null;
  const m = String(raw).match(/(\d+)[,.](\d{2})/);
  if (!m) return null;
  const value = Number(`${m[1]}.${m[2]}`);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function stripTags(value: string): string {
  return value.replace(/<[^>]+>/g, " ");
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, " ");
}

function normalizeAscii(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * @description L'en-tête d'édition porte un drapeau France ou un libellé VF.
 */
function headerLooksFrench(headerHtml: string): boolean {
  const ascii = normalizeAscii(decodeHtml(headerHtml));
  return /france|francais|flags\/fr\.(?:png|svg)|\bvf\b/.test(ascii);
}

/**
 * @description En-tête clairement étranger (US, Japon, Corée…) sans signal VF.
 */
function headerLooksForeignOnly(headerHtml: string): boolean {
  if (headerLooksFrench(headerHtml)) return false;
  const ascii = normalizeAscii(decodeHtml(headerHtml));
  return /etats-unis|etats unis|\busa\b|japon|japan|coree|korea|chine|china|flags\/(?:us|jp|kr|cn)\.(?:png|svg)|\bvo\b/.test(
    ascii,
  );
}

/**
 * @description HTML de l'en-tête juste avant un bloc `edition_N`.
 */
function editionHeaderBefore(html: string, index: number): string {
  const before = html.slice(Math.max(0, index - 2500), index);
  const toggleAt = before.lastIndexOf("edition_toggle");
  const legacyAt = before.lastIndexOf("infos_edition");
  const at = Math.max(toggleAt, legacyAt);
  return at >= 0 ? before.slice(at) : before.slice(-600);
}

/**
 * @description Identifiants d'éditions VF (ancien lien `infos_edition` ou en-tête `edition_toggle`).
 */
function findFrenchEditionIds(html: string): Set<string> {
  const ids = new Set<string>();

  const headerRe =
    /<a\b[^>]*class="[^"]*\binfos_edition\b[^"]*"[^>]*onclick="[^"]*swap\(\s*'([^']+)'\s*\)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = headerRe.exec(html)) != null) {
    const id = match[1];
    const inner = match[2] ?? "";
    if (!id) continue;
    if (headerLooksFrench(inner) || (!headerLooksForeignOnly(inner) && /\(vf\)/i.test(inner))) {
      ids.add(id);
    }
  }

  const blockRe = /<div\b[^>]*\bedition_volumes\b[^>]*>/gi;
  while ((match = blockRe.exec(html)) != null) {
    const id = match[0].match(/\bid="(edition_\d+)"/i)?.[1];
    if (!id || ids.has(id)) continue;
    const header = editionHeaderBefore(html, match.index);
    if (headerLooksFrench(header)) ids.add(id);
  }

  return ids;
}

/**
 * @description Contenu HTML d'un bloc `edition_N`.
 */
function extractEditionBlockHtml(html: string, editionId: string): string | null {
  const escaped = editionId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `<div[^>]*\\bid="${escaped}"[^>]*>([\\s\\S]*?)(?=<div[^>]*\\bid="edition_\\d+"|$)`,
    "i",
  );
  const match = html.match(re);
  return match?.[1] ?? null;
}

/**
 * @description Zone HTML VF uniquement (éditions France), sinon page entière.
 */
function resolveVfScopeHtml(html: string): string {
  const frenchIds = findFrenchEditionIds(html);
  if (frenchIds.size > 0) {
    const parts: string[] = [];
    for (const id of frenchIds) {
      const block = extractEditionBlockHtml(html, id);
      if (block) parts.push(block);
    }
    if (parts.length > 0) return parts.join("\n");
  }

  // Nouvelle fiche : les éditions sont là, mais aucune n'est VF. On n'importe pas la VO.
  if (/class="[^"]*\bedition_volumes\b/i.test(html)) return "";

  const first = html.match(
    /<div[^>]*\bid="(edition_\d+)"[^>]*>([\s\S]*?)(?=<div[^>]*\bid="edition_\d+"|$)/i,
  );
  return first?.[0] ?? html;
}

/**
 * @description Carte encore « à paraître » (image opaque ou infobulle).
 * Ces tomes sont dans le HTML même quand l'édition est repliée.
 */
function isUpcomingVolumeCard(block: string): boolean {
  if (/<img\b[^>]*\bclass="[^"]*\bopa\b/i.test(block)) return true;
  return /a paraitre/.test(normalizeAscii(decodeHtml(block)));
}

/**
 * @description Parse une carte `.unVol` : numéro, cover, date, URL fiche.
 */
function parseUnVolCard(
  block: string,
  seriesSlug: string,
): VolumeRow | null {
  const escaped = seriesSlug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hrefMatch = block.match(
    new RegExp(
      `href="(/[^"]*/${escaped}/volume-(\\d+)(?:,\\d+)?\\.html)"`,
      "i",
    ),
  );
  if (!hrefMatch?.[1] || !hrefMatch[2]) return null;
  if (classifyNautiljonVolumeVariant(hrefMatch[1], block) !== "simple") return null;
  if (isUpcomingVolumeCard(block)) return null;

  const num = Number(hrefMatch[2]);
  if (!Number.isFinite(num) || num <= 0) return null;

  let coverUrl: string | undefined;
  const img = block.match(/src="([^"]+)"/i);
  if (img?.[1]) {
    const abs = absolutizeNautiljonUrl(
      img[1].replace(/\/mini\//g, "/").replace(/\/imagesmin\//g, "/images/"),
    );
    coverUrl = normalizeCoverImageUrl(abs) || undefined;
  }

  const text = decodeHtml(stripTags(block)).replace(/\s+/g, " ").trim();
  const releaseDate = extractReleaseDateVfFromText(text) ?? undefined;
  const catalogPrice = parseNautiljonPriceEur(text) ?? undefined;
  const pageUrl = absolutizeNautiljonUrl(hrefMatch[1]);

  return {
    volumeNumber: num,
    volumeLabel: `Tome ${num}`,
    coverUrl,
    releaseDate,
    catalogPrice,
    pageUrl,
  };
}

/**
 * @description Découpe les sections `h3` (Volume simple, Collector, Spécial, Coffret).
 */
function splitVolumeSections(html: string): Array<{ title: string; html: string }> {
  const sections: Array<{ title: string; html: string }> = [];
  const re = /<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3\b|$)/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) != null) {
    const title = decodeHtml(stripTags(match[1] ?? "")).replace(/\s+/g, " ").trim();
    if (!title) continue;
    sections.push({ title, html: match[2] ?? "" });
  }
  return sections;
}

/**
 * @description HTML des seules sections simples.
 * S'il existe un « Volume simple », Collector / Spécial / Coffret sont ignorés.
 * @param scopeHtml - Bloc édition VF.
 */
function htmlForSimpleVolumes(scopeHtml: string): string {
  const sections = splitVolumeSections(scopeHtml);
  if (sections.length === 0) return scopeHtml;

  const simple = sections.filter(
    (section) => classifyNautiljonVolumeVariant("", section.title) === "simple",
  );
  if (simple.length > 0) {
    return simple.map((section) => section.html).join("\n");
  }

  const onlyVariants = sections.every(
    (section) => classifyNautiljonVolumeVariant("", section.title) !== "simple",
  );
  return onlyVariants ? "" : scopeHtml;
}

/**
 * @description Tomes VF depuis les cartes `.unVol` d'une zone HTML.
 */
function extractVolumesFromUnVolCards(
  scopeHtml: string,
  seriesSlug: string,
): VolumeRow[] {
  const cardRe =
    /<div[^>]*class="[^"]*\bunVol\b[^"]*"[^>]*>([\s\S]*?)(?=<div[^>]*class="[^"]*\bunVol\b|<div[^>]*class="[^"]*\bunChap\b|<h3\b|$)/gi;
  const seen = new Set<number>();
  const volumes: VolumeRow[] = [];

  let card: RegExpExecArray | null;
  while ((card = cardRe.exec(scopeHtml)) != null) {
    const parsed = parseUnVolCard(card[1] ?? "", seriesSlug);
    if (!parsed || parsed.volumeNumber == null) continue;
    if (seen.has(parsed.volumeNumber)) continue;
    seen.add(parsed.volumeNumber);
    volumes.push(parsed);
  }

  volumes.sort(
    (a, b) => (a.volumeNumber ?? 0) - (b.volumeNumber ?? 0),
  );
  return volumes;
}

/**
 * @description Fallback : liens volume-N dans une zone HTML.
 */
function extractVolumesFromHrefFallback(
  scopeHtml: string,
  seriesSlug: string,
): VolumeRow[] {
  const escaped = seriesSlug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `href="(/[^"]*/${escaped}/volume-(\\d+)(?:,\\d+)?\\.html)"`,
    "gi",
  );
  const seen = new Set<number>();
  const volumes: VolumeRow[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(scopeHtml)) != null) {
    const num = Number(match[2]);
    const href = match[1];
    if (!Number.isFinite(num) || num <= 0 || seen.has(num) || !href) continue;
    seen.add(num);
    volumes.push({
      volumeNumber: num,
      volumeLabel: `Tome ${num}`,
      pageUrl: absolutizeNautiljonUrl(href),
    });
  }
  volumes.sort(
    (a, b) => (a.volumeNumber ?? 0) - (b.volumeNumber ?? 0),
  );
  return volumes;
}

/**
 * @description Filtre comme Tampermonkey : VF déjà sortis (compteur VF + date).
 * @param volumes - Tomes bruts.
 * @param volumesVfCount - Nb volumes VF Nautiljon (parus).
 */
export function filterReleasedVfVolumes(
  volumes: VolumeRow[],
  volumesVfCount?: number | null,
): VolumeRow[] {
  const maxVf =
    volumesVfCount != null && volumesVfCount > 0 ? volumesVfCount : null;

  return volumes.filter((volume) => {
    if (maxVf != null && volume.volumeNumber != null && volume.volumeNumber > maxVf) {
      return false;
    }
    if (!isNautiljonVolumeReleased(volume.releaseDate)) {
      return false;
    }
    return true;
  });
}

/**
 * @description Extrait les tomes VF listés sur la fiche (édition France uniquement).
 * @param html - HTML fiche série.
 * @param pageUrl - URL canonique.
 * @param volumesVfCount - Compteur VF pour exclure les annoncés non parus.
 */
export function extractNautiljonVfVolumeRows(
  html: string,
  pageUrl: string,
  volumesVfCount?: number | null,
): VolumeRow[] {
  const seriesSlug = pageUrl.match(
    /nautiljon\.com\/(?:mangas|light_novels|animes|artbook|manhwa|manhua)\/([^/?#]+)\.html/i,
  )?.[1];
  if (!seriesSlug) return [];

  const scopeHtml = htmlForSimpleVolumes(resolveVfScopeHtml(html));
  const fromCards = extractVolumesFromUnVolCards(scopeHtml, seriesSlug);
  const raw =
    fromCards.length > 0
      ? fromCards
      : extractVolumesFromHrefFallback(scopeHtml, seriesSlug);

  return filterReleasedVfVolumes(raw, volumesVfCount);
}

/**
 * @description Extrait couverture / date / prix depuis le HTML d'une fiche tome.
 */
export function extractNautiljonVolumeDetailsFromHtml(html: string): {
  coverUrl: string | null;
  releaseDate: string | null;
  catalogPrice: number | null;
} {
  let releaseDate: string | null = null;

  const metaVf =
    findNautiljonMetaChunk(html, ["Date de parution VF", "Parution VF"]) ||
    html.match(
      /(?:Date de parution|Parution)\s*VF\s*:?\s*(?:<\/[^>]+>)?\s*([^<]{6,40})/i,
    )?.[1] ||
    null;
  if (metaVf) {
    const cleaned = decodeHtml(stripTags(metaVf)).replace(/\s+/g, " ").trim();
    releaseDate =
      nautiljonDateToIso(cleaned) ||
      extractReleaseDateVfFromText(`Parution VF: ${cleaned}`);
  }
  if (!releaseDate) {
    releaseDate = extractReleaseDateVfFromText(
      decodeHtml(stripTags(html)).slice(0, 12000),
    );
  }

  let coverUrl: string | null = null;
  const coverHref =
    html.match(
      /href="([^"]*\/images\/manga_volumes\/[^"]+)"[^>]*(?:id="[^"]*couverture|class="[^"]*cbox)/i,
    ) ||
    html.match(
      /href="([^"]*\/images\/manga_volumes\/(?!mini\/)[^"]+\.(?:webp|jpg|jpeg|png)[^"]*)"/i,
    );
  if (coverHref?.[1]) {
    coverUrl = absolutizeNautiljonUrl(coverHref[1].replace(/\/mini\//g, "/"));
  }
  if (!coverUrl) {
    const img = html.match(
      /src="([^"]*\/(?:images\/)?manga_volumes\/[^"]+)"/i,
    );
    if (img?.[1]) {
      coverUrl = absolutizeNautiljonUrl(
        img[1].replace(/\/mini\//g, "/").replace(/\/imagesmin\//g, "/images/"),
      );
    }
  }

  const priceChunk = findNautiljonMetaChunk(html, ["Prix"]);
  const metaPrice =
    priceChunk?.match(/itemprop="price"[^>]*content="(\d+[,.]\d{2})"/i)?.[1] ||
    priceChunk?.match(/content="(\d+[,.]\d{2})"[^>]*itemprop="price"/i)?.[1] ||
    null;
  const priceMatch =
    metaPrice ||
    (priceChunk ? decodeHtml(stripTags(priceChunk)) : null) ||
    html.match(/Prix\s*:?\s*(\d+[,.]\d{2})\s*€?/i)?.[1] ||
    null;

  return {
    coverUrl: coverUrl ? normalizeCoverImageUrl(coverUrl) : null,
    releaseDate,
    catalogPrice: parseNautiljonPriceEur(priceMatch),
  };
}

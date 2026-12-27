import { normalizeTitleForComparison } from "@/utils/textNormalize";
import { buildAdkamiAnimeUrl } from "@/utils/animeExternalLinks";
import { normalizeEpisodeCount } from "@/utils/adkamiAgendaWatched";
import {
  ADKAMI_AUDIO_CODE,
  parseAdkamiEpisodeUrlParts,
} from "@/utils/adkamiUrlParts";
import { getAdkamiAudioPreference } from "@/utils/adkamiUnknownTypes";

/** Entrée agenda ADKami (semaine). */
export interface AdkamiAgendaEntry {
  adkamiId: number;
  episodeNumber: number | null;
  episodeLabel: string;
  title: string;
  /** Epoch secondes de la sortie. */
  releaseAtUnix: number;
  dayLabel: string;
  coverUrl: string | null;
  pageUrl: string;
  isVf: boolean;
  isSpecial: boolean;
}

/**
 * @description Retire les suffixes de saison type « S2 » pour le match titre.
 */
export function stripAnimeSeasonSuffix(title: string): string {
  return title
    .replace(/\s+S\d+\s*$/i, "")
    .replace(/\s+Season\s*\d+\s*$/i, "")
    .trim();
}

/**
 * @description Normalise un titre animé pour comparaison ADKami ↔ catalogue.
 */
export function normalizeAdkamiTitle(title: string): string {
  return normalizeTitleForComparison(stripAnimeSeasonSuffix(title))
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * @description Extrait l'ID et le n° d'épisode depuis une URL fiche ADKami.
 * Ex. `/anime/3070/88/1/2/4/` → `{ adkamiId: 3070, episodeNumber: 88 }`.
 */
export function parseAdkamiEpisodeFromUrl(
  url: string | null | undefined,
): { adkamiId: number; episodeNumber: number | null } | null {
  if (!url?.trim()) return null;
  const match = url
    .trim()
    .match(
      /(?:adkami\.com)?\/(?:anime|hentai|drama)\/(\d+)(?:\/(\d+(?:\.\d+)?))?/i,
    );
  if (!match) return null;
  const adkamiId = Number(match[1]);
  if (!Number.isFinite(adkamiId) || adkamiId <= 0) return null;
  const episodeRaw = match[2] != null ? Number(match[2]) : null;
  const episodeNumber =
    episodeRaw != null && Number.isFinite(episodeRaw) && episodeRaw > 0
      ? normalizeEpisodeCount(episodeRaw)
      : null;
  return { adkamiId, episodeNumber };
}

/**
 * @description Parse le HTML de l'agenda ADKami (semaine).
 * Structure 2026 : colonnes `colone`, heure `date_hour`, liens relatifs.
 * Repli sur l'ancienne structure `data-info` / `data-time` si elle est encore présente.
 * Les sorties VF ou VOSTFR suivent la préférence audio ADKami (VOSTFR par défaut).
 */
export function parseAdkamiAgendaHtml(html: string): AdkamiAgendaEntry[] {
  const entries = html.includes("date_hour")
    ? parseCurrentAgendaHtml(html)
    : parseLegacyAgendaHtml(html);
  return filterAgendaByAudioPreference(entries);
}

/**
 * @description Lit l'agenda ADKami 2026 (colonnes par jour, sans data-info).
 */
function parseCurrentAgendaHtml(html: string): AdkamiAgendaEntry[] {
  const entries: AdkamiAgendaEntry[] = [];
  const monday = resolveAgendaMonday(html);
  const columnRegex =
    /<div\b[^>]*\bclass="[^"]*\bcolone\b[^"]*"[^>]*>/gi;
  const starts: Array<{ index: number; tag: string }> = [];
  let columnMatch: RegExpExecArray | null;
  while ((columnMatch = columnRegex.exec(html)) !== null) {
    starts.push({ index: columnMatch.index, tag: columnMatch[0] });
  }

  for (let i = 0; i < starts.length; i += 1) {
    const start = starts[i]!;
    const end = starts[i + 1]?.index ?? html.length;
    const column = html.slice(start.index, end);
    const dayMatch = column.match(/<h3>([^<]+)<\/h3>/i);
    const dayLabel = dayMatch?.[1]?.trim() ?? "";
    const dayDate = parseColumnDate(start.tag, monday);

    const episodeRegex =
      /<div\b[^>]*\bclass="[^"]*\bepisode\b[^"]*"[^>]*>([\s\S]*?<div\b[^>]*\bclass="info"[^>]*>[\s\S]*?<\/div>)\s*<\/div>/gi;
    let episodeMatch: RegExpExecArray | null;
    while ((episodeMatch = episodeRegex.exec(column)) !== null) {
      const block = episodeMatch[1] ?? "";
      const before = column.slice(
        Math.max(0, episodeMatch.index - 220),
        episodeMatch.index,
      );
      const wrapperUrl = before.match(
        /<a\b[^>]*\bhref="([^"]+)"[^>]*>\s*$/i,
      )?.[1];
      const innerUrl = block.match(/\bhref="([^"]+)"/i)?.[1];
      const rawUrl = wrapperUrl || innerUrl || "";
      const pageUrl = absolutizeAdkamiUrl(rawUrl);
      const fromUrl = parseAdkamiEpisodeFromUrl(pageUrl);

      const coverUrl =
        block.match(/<img\b[^>]*\bsrc="([^"]+)"/i)?.[1]?.trim() || null;
      const timeHtml =
        block.match(
          /<span\b[^>]*\bclass="[^"]*\bdate_hour\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i,
        ) ?? null;
      const timeTitle =
        block.match(
          /<span\b[^>]*\bclass="[^"]*\bdate_hour\b[^"]*"[^>]*\btitle="([^"]+)"/i,
        )?.[1] ??
        block.match(
          /<span\b[^>]*\btitle="([^"]+)"[^>]*\bclass="[^"]*\bdate_hour\b/i,
        )?.[1] ??
        "";
      const releaseAtUnix = parseAgendaReleaseUnix(
        timeTitle,
        decodeHtml(timeHtml?.[1] ?? ""),
        dayDate,
      );

      const episMatch = block.match(/<p\b[^>]*\bclass="epis"[^>]*>([\s\S]*?)<\/p>/i);
      const titleMatch = block.match(
        /<p\b[^>]*\bclass="title"[^>]*(?:\btitle="([^"]*)")?[^>]*>([\s\S]*?)<\/p>/i,
      );
      const episodeLabel = decodeHtml(episMatch?.[1] ?? "").trim();
      const title = decodeHtml(titleMatch?.[1] || titleMatch?.[2] || "").trim();
      const adkamiId = fromUrl?.adkamiId;
      if (!title || !adkamiId || releaseAtUnix == null) continue;

      const episodeNumber =
        fromUrl?.episodeNumber ?? parseEpisodeNumber(episodeLabel);
      const audio = parseAdkamiEpisodeUrlParts(pageUrl)?.audio;
      const isVf =
        audio != null
          ? audio === ADKAMI_AUDIO_CODE.vf
          : /\bvf\b/i.test(episodeLabel);

      entries.push({
        adkamiId,
        episodeNumber,
        episodeLabel,
        title,
        releaseAtUnix,
        dayLabel,
        coverUrl,
        pageUrl: pageUrl || buildAdkamiAnimeUrl(adkamiId),
        isVf,
        isSpecial: !/^episode\b/i.test(episodeLabel.trim()),
      });
    }
  }

  return entries;
}

/**
 * @description Ancien agenda ADKami (`data-info` et `data-time`).
 */
function parseLegacyAgendaHtml(html: string): AdkamiAgendaEntry[] {
  const entries: AdkamiAgendaEntry[] = [];
  const columns = html.split(/<div\s+class="colone"[^>]*>/i).slice(1);

  for (const column of columns) {
    const dayMatch = column.match(/<h3>([^<]+)<\/h3>/i);
    const dayLabel = dayMatch?.[1]?.trim() ?? "";

    const startRegex =
      /(?:<a\s+href="(https?:\/\/[^"]*\/(?:anime|hentai|drama)\/\d+[^"]*)"\s*>\s*)?<div\s+class="col-12 episode[^"]*"\s+data-info="([^"]+)"/gi;

    let startMatch: RegExpExecArray | null;
    while ((startMatch = startRegex.exec(column)) !== null) {
      const wrapperUrl = startMatch[1]?.trim() || null;
      const dataInfo = startMatch[2];
      const rest = column.slice(startMatch.index + startMatch[0].length);
      const bodyMatch = rest.match(
        /^([\s\S]*?)<div class="info">([\s\S]*?)<\/div>\s*<\/div>/i,
      );
      if (!bodyMatch) continue;

      const beforeInfo = bodyMatch[1];
      const infoHtml = bodyMatch[2];

      const infoParts = dataInfo.split(",").map((p) => Number(p.trim()));
      const adkamiIdFromInfo = infoParts[0];
      if (!Number.isFinite(adkamiIdFromInfo) || adkamiIdFromInfo <= 0) continue;

      const coverMatch = beforeInfo.match(/<img[^>]+src="([^"]+)"/i);
      const timeMatch = beforeInfo.match(/data-time="(\d+)"/i);
      const episMatch = infoHtml.match(/<p class="epis">([\s\S]*?)<\/p>/i);
      const titleMatch = infoHtml.match(
        /<p class="title"[^>]*(?:title="([^"]*)")?[^>]*>([\s\S]*?)<\/p>/i,
      );
      const innerUrlMatch = infoHtml.match(
        /href="(https?:\/\/[^"]*\/(?:anime|hentai|drama)\/\d+[^"]*)"/i,
      );

      const releaseAtUnix = timeMatch ? Number(timeMatch[1]) : NaN;
      const episodeLabel = decodeHtml(episMatch?.[1] ?? "").trim();
      const title = decodeHtml(titleMatch?.[1] || titleMatch?.[2] || "").trim();
      if (!title || !Number.isFinite(releaseAtUnix)) continue;

      const pageUrl =
        wrapperUrl ||
        innerUrlMatch?.[1]?.trim() ||
        buildAdkamiAnimeUrl(adkamiIdFromInfo);

      const fromUrl = parseAdkamiEpisodeFromUrl(pageUrl);
      const adkamiId = fromUrl?.adkamiId ?? adkamiIdFromInfo;

      const episodeFromInfoRaw =
        Number.isFinite(infoParts[1]) && infoParts[1] > 0 ? infoParts[1] : null;
      const episodeFromInfo =
        episodeFromInfoRaw != null
          ? normalizeEpisodeCount(episodeFromInfoRaw)
          : null;
      const episodeFromLabel = parseEpisodeNumber(episodeLabel);
      // Priorité : numéro dans l'URL (fiable) → libellé → data-info.
      const episodeNumber =
        fromUrl?.episodeNumber ?? episodeFromLabel ?? episodeFromInfo;

      entries.push({
        adkamiId,
        episodeNumber,
        episodeLabel,
        title,
        releaseAtUnix,
        dayLabel,
        coverUrl: coverMatch?.[1]?.trim() || null,
        pageUrl,
        isVf: /\bvf\b/i.test(episodeLabel),
        isSpecial: !/^episode\b/i.test(episodeLabel.trim()),
      });
    }
  }

  return entries;
}

const FRENCH_MONTHS: Record<string, number> = {
  janvier: 0,
  fevrier: 1,
  février: 1,
  mars: 2,
  avril: 3,
  mai: 4,
  juin: 5,
  juillet: 6,
  aout: 7,
  août: 7,
  septembre: 8,
  octobre: 9,
  novembre: 10,
  decembre: 11,
  décembre: 11,
};

/**
 * @description Préfixe une URL ADKami relative.
 */
function absolutizeAdkamiUrl(href: string): string {
  const trimmed = href.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return `https://www.adkami.com${trimmed}`;
  return trimmed;
}

/**
 * @description Lundi de la semaine affichée, déduit des liens semaine précédente / suivante.
 */
function resolveAgendaMonday(html: string): Date | null {
  const dates = [
    ...html.matchAll(/agenda\?date=(\d{2}-\d{2}-\d{2})/gi),
  ].map((match) => parseYyMmDd(match[1] ?? ""));
  const previous = dates[0];
  const next = dates[1];
  if (previous) {
    const monday = new Date(previous);
    monday.setDate(monday.getDate() + 7);
    return monday;
  }
  if (next) {
    const monday = new Date(next);
    monday.setDate(monday.getDate() - 7);
    return monday;
  }
  return null;
}

/**
 * @description Parse une date ADKami `YY-MM-DD` en Date locale à minuit.
 */
function parseYyMmDd(raw: string): Date | null {
  const match = raw.match(/^(\d{2})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = 2000 + Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * @description Date du jour d'une colonne (`aria-label="Lundi 21 décembre"`).
 */
function parseColumnDate(
  columnTag: string,
  monday: Date | null,
): { year: number; monthIndex: number; day: number } | null {
  const label = columnTag.match(/\baria-label="([^"]+)"/i)?.[1] ?? "";
  const match = label.match(/(\d{1,2})\s+([A-Za-zéûôîàùç]+)/i);
  if (!match || !monday) return null;
  const day = Number(match[1]);
  const monthIndex = FRENCH_MONTHS[match[2]!.toLowerCase()];
  if (!Number.isFinite(day) || monthIndex == null) return null;
  let year = monday.getFullYear();
  if (monthIndex < monday.getMonth()) {
    year += 1;
  }
  return { year, monthIndex, day };
}

/**
 * @description Heure de sortie : titre complet si présent, sinon heure + date de colonne.
 * Les horaires ADKami sont ceux de Paris.
 */
function parseAgendaReleaseUnix(
  title: string,
  clock: string,
  dayDate: { year: number; monthIndex: number; day: number } | null,
): number | null {
  const titled = title.match(
    /(\d{1,2})\s+([A-Za-zéûôîàùç]+)\s+(\d{4})\s+(\d{1,2})h(\d{2})/i,
  );
  if (titled) {
    const monthIndex = FRENCH_MONTHS[titled[2]!.toLowerCase()];
    if (monthIndex == null) return null;
    return parisLocalToUnix(
      Number(titled[3]),
      monthIndex,
      Number(titled[1]),
      Number(titled[4]),
      Number(titled[5]),
    );
  }

  const clockMatch = clock.match(/(\d{1,2}):(\d{2})/);
  if (!clockMatch || !dayDate) return null;
  return parisLocalToUnix(
    dayDate.year,
    dayDate.monthIndex,
    dayDate.day,
    Number(clockMatch[1]),
    Number(clockMatch[2]),
  );
}

/**
 * @description Convertit une heure Europe/Paris en epoch secondes.
 */
function parisLocalToUnix(
  year: number,
  monthIndex: number,
  day: number,
  hour: number,
  minute: number,
): number {
  const utcGuess = Date.UTC(year, monthIndex, day, hour, minute, 0);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(new Date(utcGuess));
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  const asUtc = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    read("hour"),
    read("minute"),
    read("second"),
  );
  return Math.floor((utcGuess - (asUtc - utcGuess)) / 1000);
}

/**
 * @description Garde la langue audio choisie. Une fiche sans piste connue est conservée.
 */
function filterAgendaByAudioPreference(
  entries: AdkamiAgendaEntry[],
): AdkamiAgendaEntry[] {
  const preferVf = getAdkamiAudioPreference() === "vf";
  return entries.filter((entry) => {
    const audio = parseAdkamiEpisodeUrlParts(entry.pageUrl)?.audio;
    if (audio == null) return true;
    return preferVf
      ? audio === ADKAMI_AUDIO_CODE.vf
      : audio === ADKAMI_AUDIO_CODE.vostfr;
  });
}

/**
 * @description Extrait le n° d'épisode depuis un libellé (« Episode 9 », « Episode 36.5 »…).
 */
function parseEpisodeNumber(label: string): number | null {
  const match = label.match(/episode\s+(\d+(?:\.\d+)?)/i);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  return normalizeEpisodeCount(n);
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .trim();
}

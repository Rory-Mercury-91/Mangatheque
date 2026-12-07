import type {
  TrackerFieldSyncDecision,
  TrackerRemoteProgress,
  TrackerSyncDecisionKind,
  TrackerSyncField,
} from "@/types/tracker";

/** Mémoire d'un compteur pour détecter un pull déjà appliqué puis annulé. */
export interface TrackerFieldSyncMemory {
  autoPulledRemote: number | null;
  rejectedRemote: number | null;
  conflictShows: number;
  /**
   * True si l'utilisateur a modifié ce compteur dans l'app.
   * Tant que c'est faux, les trackers restent la source du compteur.
   */
  manuallyEdited?: boolean;
}

/**
 * @description True si le compteur est vide (non commencé).
 */
export function isEmptyTrackerCount(value: number): boolean {
  return !Number.isFinite(value) || value <= 0;
}

/**
 * @description Max des compteurs distants (vide = 0).
 * Un tracker à 49 et l'autre à 0 → 49 (le rempli l'emporte).
 */
export function pickTrackerSideCounts(remotes: TrackerRemoteProgress[]): {
  chapters: number;
  volumes: number;
  status: string | null;
} {
  if (remotes.length === 0) {
    return { chapters: 0, volumes: 0, status: null };
  }
  let chapters = 0;
  let volumes = 0;
  for (const remote of remotes) {
    if (remote.chaptersRead != null && remote.chaptersRead > chapters) {
      chapters = remote.chaptersRead;
    }
    if (remote.volumesRead != null && remote.volumesRead > volumes) {
      volumes = remote.volumesRead;
    }
  }
  const dated = remotes.filter((remote) => remote.updatedAtMs != null);
  const pool = dated.length > 0 ? dated : remotes;
  const best = pool.reduce((acc, current) =>
    (current.updatedAtMs ?? 0) >= (acc.updatedAtMs ?? 0) ? current : acc,
  );
  return { chapters, volumes, status: best.status ?? null };
}

/**
 * @description Décide pull / push / conflit / rien pour un compteur.
 * Sans saisie manuelle, la valeur des trackers est reprise (les API gardent la main).
 * Un conflit n'est ouvert que si le compteur a été modifié dans l'app auparavant.
 */
export function decideTrackerFieldSync(params: {
  field: TrackerSyncField;
  local: number;
  remote: number;
  memory?: TrackerFieldSyncMemory | null;
}): TrackerFieldSyncDecision {
  const local = Math.max(0, Math.floor(params.local));
  const remote = Math.max(0, Math.floor(params.remote));
  const memory = params.memory;
  const shows = memory?.conflictShows ?? 0;
  const manual =
    memory?.manuallyEdited === true || memory?.rejectedRemote != null;

  if (local === remote) {
    return {
      field: params.field,
      kind: "none",
      local,
      remote,
      repeated: false,
    };
  }

  const localEmpty = isEmptyTrackerCount(local);
  const remoteEmpty = isEmptyTrackerCount(remote);

  // Tracker vide : on publie la valeur locale, qu'elle vienne de l'app ou d'une API.
  if (remoteEmpty && !localEmpty) {
    return {
      field: params.field,
      kind: "push",
      local,
      remote,
      repeated: false,
    };
  }

  // Les API tiennent le compteur : on aligne l'app dessus, sans demander.
  if (!manual) {
    return {
      field: params.field,
      kind: "pull",
      local,
      remote,
      repeated: false,
    };
  }

  return {
    field: params.field,
    kind: "conflict",
    local,
    remote,
    repeated: shows >= 1,
  };
}

/**
 * @description Cible à pousser : null si conflit (on n'écrase pas ce compteur).
 */
export function targetCountForPush(
  decision: TrackerFieldSyncDecision,
): number | null {
  switch (decision.kind) {
    case "pull":
      return decision.remote;
    case "push":
    case "none":
      return decision.local;
    case "conflict":
      return null;
    default: {
      const _exhaustive: never = decision.kind;
      return _exhaustive;
    }
  }
}

/**
 * @description Statut liste à envoyer selon la cible poussée.
 */
export function statusForPushedProgress(
  chapters: number | null,
  volumes: number | null,
): string | null {
  const chapterCount = chapters ?? 0;
  const volumeCount = volumes ?? 0;
  if (chapterCount > 0 || volumeCount > 0) {
    return "reading";
  }
  if (chapters === 0 || volumes === 0) {
    return "plan_to_read";
  }
  return null;
}

/**
 * @description Statut à pousser après un merge. Un conflit non tranché
 * ne doit pas faire basculer la liste en « à lire ».
 */
export function statusForSyncDecisions(
  chapterDecision: TrackerFieldSyncDecision | null,
  volumeDecision: TrackerFieldSyncDecision | null,
): string | null {
  if (
    chapterDecision?.kind === "conflict" ||
    volumeDecision?.kind === "conflict"
  ) {
    return null;
  }
  return statusForPushedProgress(
    chapterDecision ? targetCountForPush(chapterDecision) : null,
    volumeDecision ? targetCountForPush(volumeDecision) : null,
  );
}

export type { TrackerSyncDecisionKind };

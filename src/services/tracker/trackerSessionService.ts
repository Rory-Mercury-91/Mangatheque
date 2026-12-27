import { fetchAniListViewer } from "@/services/tracker/anilistApi";
import { fetchMalViewer } from "@/services/tracker/malApi";
import {
  refreshAniListAccessToken,
  refreshMalAccessToken,
  type TrackerOauthTokens,
} from "@/services/tracker/trackerOauthService";
import {
  loadTrackerSecrets,
  updateTrackerIdentity,
  upsertTrackerAccount,
  type TrackerStoredSecrets,
} from "@/services/tracker/trackerTokenService";
import type {
  TrackerProvider,
  TrackerSessionCheck,
} from "@/types/tracker";

/** Marge avant expiration : on renouvelle plutôt que d'attendre le refus API. */
const REFRESH_SKEW_MS = 5 * 60 * 1000;

const ensureInflight = new Map<TrackerProvider, Promise<string | null>>();
const refreshInflight = new Map<TrackerProvider, Promise<string | null>>();

/**
 * @description Indique si une erreur API correspond à un jeton refusé ou révoqué.
 * @param error - Erreur levée par MAL ou AniList.
 * @returns True si la session doit être considérée comme expirée.
 */
export function isTrackerAuthFailure(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    /HTTP (401|403)\b/i.test(message) ||
    /invalid[_ ]token/i.test(message) ||
    /unauthorized/i.test(message) ||
    /access denied/i.test(message) ||
    /token.*(expir|invalid|revok)/i.test(message)
  );
}

/**
 * @description Renouvelle le jeton d'un provider et enregistre le résultat.
 * @param provider - MAL ou AniList.
 * @param secrets - Jetons actuellement stockés.
 * @returns Le nouvel access token, ou null si le renouvellement échoue.
 */
async function refreshStoredSession(
  provider: TrackerProvider,
  secrets: TrackerStoredSecrets,
): Promise<string | null> {
  const existing = refreshInflight.get(provider);
  if (existing) {
    return existing;
  }

  const job = (async () => {
    if (!secrets.refreshToken) {
      return null;
    }

    let tokens: TrackerOauthTokens;
    try {
      tokens =
        provider === "mal"
          ? await refreshMalAccessToken(secrets.refreshToken)
          : await refreshAniListAccessToken(secrets.refreshToken);
    } catch {
      return null;
    }

    await upsertTrackerAccount({
      provider,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken ?? secrets.refreshToken,
      expiresAt: tokens.expiresAt,
      externalUserId: secrets.externalUserId,
      externalUsername: secrets.externalUsername,
    });
    return tokens.accessToken;
  })().finally(() => {
    refreshInflight.delete(provider);
  });

  refreshInflight.set(provider, job);
  return job;
}

/**
 * @description Retourne un jeton utilisable, en le renouvelant s'il expire bientôt.
 * @param provider - MAL ou AniList.
 * @returns Le jeton, ou null si le compte est absent ou la session morte.
 */
export async function ensureTrackerAccessToken(
  provider: TrackerProvider,
): Promise<string | null> {
  const existing = ensureInflight.get(provider);
  if (existing) {
    return existing;
  }

  const job = (async () => {
    const secrets = await loadTrackerSecrets(provider);
    if (!secrets?.accessToken) {
      return null;
    }

    const expiresMs = secrets.expiresAt
      ? Date.parse(secrets.expiresAt)
      : Number.NaN;
    const expired = Number.isFinite(expiresMs) && expiresMs <= Date.now();
    const expiringSoon =
      Number.isFinite(expiresMs) && expiresMs <= Date.now() + REFRESH_SKEW_MS;

    if (!expiringSoon) {
      return secrets.accessToken;
    }

    const refreshed = await refreshStoredSession(provider, secrets);
    if (refreshed) {
      return refreshed;
    }
    return expired ? null : secrets.accessToken;
  })().finally(() => {
    ensureInflight.delete(provider);
  });

  ensureInflight.set(provider, job);
  return job;
}

/**
 * @description Interroge le profil distant pour confirmer que le jeton est accepté.
 * @param provider - MAL ou AniList.
 * @param accessToken - Jeton à tester.
 * @returns L'identité distante.
 */
async function probeTrackerViewer(
  provider: TrackerProvider,
  accessToken: string,
): Promise<{ id: number; name: string }> {
  return provider === "mal"
    ? fetchMalViewer(accessToken)
    : fetchAniListViewer(accessToken);
}

/**
 * @description Vérifie qu'un compte lié est encore reconnu par MAL ou AniList.
 * Renouvelle le jeton si besoin. N'efface pas le compte en cas d'échec.
 * @param provider - MAL ou AniList.
 * @returns L'état de session à afficher.
 */
export async function verifyTrackerSession(
  provider: TrackerProvider,
): Promise<TrackerSessionCheck> {
  const secrets = await loadTrackerSecrets(provider);
  if (!secrets) {
    return {
      provider,
      state: "expired",
      username: null,
      message: "Compte tracker introuvable.",
    };
  }

  const label = provider === "mal" ? "MyAnimeList" : "AniList";

  try {
    let token = await ensureTrackerAccessToken(provider);
    if (!token) {
      return {
        provider,
        state: "expired",
        username: secrets.externalUsername,
        message: `${label} n'accepte plus la session. Reconnectez le compte.`,
      };
    }

    try {
      const viewer = await probeTrackerViewer(provider, token);
      if (
        secrets.externalUserId !== String(viewer.id) ||
        secrets.externalUsername !== viewer.name
      ) {
        await updateTrackerIdentity(
          provider,
          String(viewer.id),
          viewer.name,
        );
      }
      return {
        provider,
        state: "valid",
        username: viewer.name,
        message: null,
      };
    } catch (error) {
      if (!isTrackerAuthFailure(error)) {
        throw error;
      }

      const latest = (await loadTrackerSecrets(provider)) ?? secrets;
      token = await refreshStoredSession(provider, latest);
      if (!token) {
        return {
          provider,
          state: "expired",
          username: secrets.externalUsername,
          message: `${label} n'accepte plus la session. Reconnectez le compte.`,
        };
      }

      const viewer = await probeTrackerViewer(provider, token);
      await updateTrackerIdentity(provider, String(viewer.id), viewer.name);
      return {
        provider,
        state: "valid",
        username: viewer.name,
        message: null,
      };
    }
  } catch (error) {
    if (isTrackerAuthFailure(error)) {
      return {
        provider,
        state: "expired",
        username: secrets.externalUsername,
        message: `${label} n'accepte plus la session. Reconnectez le compte.`,
      };
    }

    return {
      provider,
      state: "unknown",
      username: secrets.externalUsername,
      message:
        error instanceof Error
          ? error.message
          : `Vérification ${label} impossible pour le moment.`,
    };
  }
}

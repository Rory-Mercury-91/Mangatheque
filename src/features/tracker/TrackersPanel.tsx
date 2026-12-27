import { useCallback, useEffect, useState } from "react";
import { Link2, RefreshCw, Unlink } from "lucide-react";
import { StickyAlert } from "@/components/common/StickyAlert";
import {
  isTrackerProviderConfigured,
  getTrackerConfigHelpMessage,
} from "@/services/tracker/trackerConfig";
import {
  startAniListOauth,
  startMalOauth,
} from "@/services/tracker/trackerOauthService";
import { syncAllWorksFromTracker } from "@/services/tracker/trackerSyncService";
import {
  formatAnimeSyncFailureReport,
  summarizeAnimeSyncResults,
  syncAllAnimesFromMal,
  syncGlobalTrackers,
} from "@/services/tracker/animeSyncService";
import {
  runExclusiveTrackerSync,
  TrackerSyncBusyError,
} from "@/services/tracker/trackerAutoSync";
import { disconnectTrackerAccount } from "@/services/tracker/trackerTokenService";
import { useLinkedTrackerSessions } from "@/hooks/useLinkedTrackerSessions";
import { useTrackerSyncBusy } from "@/hooks/useTrackerSyncBusy";
import { getTrackerSyncReport } from "@/services/tracker/trackerSyncReportStore";
import { TrackerSyncReportButton } from "@/components/layout/TrackerSyncReportButton";
import { TrackerAccountStatus } from "@/features/tracker/TrackerAccountStatus";
import type { TrackerProvider, TrackerSyncProgress } from "@/types/tracker";
import "@/features/tracker/TrackerModal.css";

type ProgressByProvider = Partial<Record<TrackerProvider, TrackerSyncProgress>>;

/**
 * @description Panneau connexions + sync manga / anime / global (sous-onglet Trackers).
 */
export function TrackersPanel() {
  const syncLocked = useTrackerSyncBusy();
  const {
    accounts,
    byProvider,
    sessions,
    loading,
    checking,
    error: loadError,
    expiredProviders,
    reload: load,
  } = useLinkedTrackerSessions();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [failureReport, setFailureReport] = useState<string | null>(null);
  const [sessionAlertDismissed, setSessionAlertDismissed] = useState(false);
  const [loadErrorDismissed, setLoadErrorDismissed] = useState(false);
  const [progressByProvider, setProgressByProvider] =
    useState<ProgressByProvider>({});

  /** Boutons sync grisés si sync locale ou sync auto/globale déjà en cours. */
  const syncButtonsDisabled = busy != null || syncLocked;
  const displayedError = error ?? (loadErrorDismissed ? null : loadError);
  const allLinkedExpired =
    accounts.length > 0 && expiredProviders.length === accounts.length;

  useEffect(() => {
    if (expiredProviders.length > 0) {
      setSessionAlertDismissed(false);
    }
  }, [expiredProviders]);

  useEffect(() => {
    setLoadErrorDismissed(false);
  }, [loadError]);

  const setProviderProgress = useCallback(
    (provider: TrackerProvider, progress: TrackerSyncProgress | null) => {
      setProgressByProvider((prev) => {
        if (progress == null) {
          const next = { ...prev };
          delete next[provider];
          return next;
        }
        return { ...prev, [provider]: progress };
      });
    },
    [],
  );

  const clearAllProgress = useCallback(() => {
    setProgressByProvider({});
  }, []);

  const handleConnect = async (provider: TrackerProvider) => {
    setBusy(`connect-${provider}`);
    setError(null);
    setInfo(null);
    try {
      if (!isTrackerProviderConfigured(provider)) {
        throw new Error(getTrackerConfigHelpMessage(provider));
      }
      if (provider === "anilist") {
        await startAniListOauth();
      } else {
        await startMalOauth();
      }
      setInfo(
        "Navigateur ouvert — validez l'autorisation. Sur mobile, l'app doit se rouvrir via mangatheque://.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
    } finally {
      setBusy(null);
    }
  };

  const handleDisconnect = async (provider: TrackerProvider) => {
    setBusy(`disconnect-${provider}`);
    setError(null);
    setInfo(null);
    try {
      await disconnectTrackerAccount(provider);
      await load();
      setInfo(
        provider === "mal"
          ? "MyAnimeList déconnecté."
          : "AniList déconnecté.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Déconnexion impossible.");
    } finally {
      setBusy(null);
    }
  };

  const handleSyncManga = async (provider: TrackerProvider) => {
    setBusy(`sync-manga-${provider}`);
    setError(null);
    setInfo(null);
    setProviderProgress(provider, {
      current: 0,
      total: 0,
      label: "Préparation…",
      phase: "loading",
    });
    try {
      const results = await runExclusiveTrackerSync(() =>
        syncAllWorksFromTracker(provider, (progress) => {
          setProviderProgress(provider, progress);
        }),
      );
      const applied = results.filter(
        (row) =>
          row.chaptersApplied != null ||
          row.volumesApplied != null ||
          (row.pushedProviders?.length ?? 0) > 0,
      ).length;
      const conflicts = getTrackerSyncReport()?.conflicts.length ?? 0;
      setInfo(
        `${applied} série${applied > 1 ? "s" : ""} manga synchronisée${applied > 1 ? "s" : ""} (${provider === "mal" ? "MAL" : "AniList"})${
          conflicts > 0
            ? ` · ${conflicts} conflit${conflicts > 1 ? "s" : ""} (voir le résultat du suivi)`
            : ""
        }.`,
      );
    } catch (err) {
      setError(
        err instanceof TrackerSyncBusyError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Sync manga impossible.",
      );
    } finally {
      setBusy(null);
      window.setTimeout(() => setProviderProgress(provider, null), 1200);
    }
  };

  const handleSyncAnime = async () => {
    setBusy("sync-anime");
    setError(null);
    setInfo(null);
    setFailureReport(null);
    setProviderProgress("mal", {
      current: 0,
      total: 0,
      label: "Préparation…",
      phase: "loading",
    });
    try {
      const results = await runExclusiveTrackerSync(() =>
        syncAllAnimesFromMal((progress) => {
          setProviderProgress("mal", progress);
        }),
      );
      setInfo(summarizeAnimeSyncResults(results));
      setFailureReport(formatAnimeSyncFailureReport(results));
    } catch (err) {
      setError(
        err instanceof TrackerSyncBusyError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Sync anime impossible.",
      );
    } finally {
      setBusy(null);
      window.setTimeout(() => setProviderProgress("mal", null), 1200);
    }
  };

  const handleSyncGlobal = async () => {
    setBusy("sync-global");
    setError(null);
    setInfo(null);
    setFailureReport(null);
    clearAllProgress();
    try {
      const result = await runExclusiveTrackerSync(() =>
        syncGlobalTrackers({
          onProgress: (provider, progress) => {
            setProviderProgress(provider, progress);
          },
        }),
      );
      setInfo(
        (() => {
          const mangaCount = Math.max(result.mangaMal, result.mangaAniList);
          const mangaParts: string[] = [];
          if (byProvider.has("mal")) mangaParts.push("MAL");
          if (byProvider.has("anilist")) mangaParts.push("AniList");
          const trackers =
            mangaParts.length > 0 ? ` (${mangaParts.join(" + ")})` : "";
          const mangaLabel =
            mangaCount > 0
              ? `manga : ${mangaCount} série${mangaCount > 1 ? "s" : ""}${trackers}`
              : `manga : aucune série${trackers}`;
          const conflicts = getTrackerSyncReport()?.conflicts.length ?? 0;
          const conflictLabel =
            conflicts > 0
              ? ` · ${conflicts} conflit${conflicts > 1 ? "s" : ""} (voir le résultat du suivi)`
              : "";
          return `Sync globale — ${mangaLabel}. ${result.animeMessage}${conflictLabel}`;
        })(),
      );
      setFailureReport(result.animeFailureReport);
    } catch (err) {
      setError(
        err instanceof TrackerSyncBusyError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Sync globale impossible.",
      );
    } finally {
      setBusy(null);
      window.setTimeout(() => clearAllProgress(), 1400);
    }
  };

  return (
    <div className="tracker-modal trackers-panel">
      <section
        className="trackers-accounts"
        aria-labelledby="trackers-accounts-title"
      >
        <div className="trackers-accounts-head">
          <h2 id="trackers-accounts-title">Comptes trackers</h2>
          <div className="trackers-accounts-actions">
            <TrackerSyncReportButton variant="panel" />
            <button
              type="button"
              className="btn-secondary btn-sm trackers-accounts-sync"
              disabled={syncButtonsDisabled || checking || allLinkedExpired}
              title={
                allLinkedExpired
                  ? "Reconnectez un compte tracker avant de synchroniser"
                  : syncLocked
                    ? "Une synchronisation est déjà en cours"
                    : "Lancer une sync manga + anime"
              }
              aria-label="Sync global"
              onClick={() => void handleSyncGlobal()}
            >
              <RefreshCw size={14} aria-hidden />
              <span className="tracker-btn-label">Sync global</span>
            </button>
          </div>
        </div>

        {loading ? (
          <p className="tracker-modal-status">Chargement…</p>
        ) : (
          <ul className="tracker-modal-list">
            {(
              [
                { provider: "mal" as const, label: "MyAnimeList" },
                { provider: "anilist" as const, label: "AniList" },
              ] as const
            ).map(({ provider, label }) => {
              const account = byProvider.get(provider);
              const session = sessions[provider];
              const sessionExpired = session?.state === "expired";
              const sessionChecking =
                Boolean(account) && (!session || session.state === "checking");
              const configured = isTrackerProviderConfigured(provider);
              const progress = progressByProvider[provider];
              const percent =
                progress && progress.total > 0
                  ? Math.min(
                      100,
                      Math.round((progress.current / progress.total) * 100),
                    )
                  : progress?.phase === "loading"
                    ? 5
                    : 0;

              return (
                <li key={provider} className="tracker-modal-row">
                  <div className="tracker-modal-row-top">
                    <div className="tracker-modal-row-main">
                      <strong>{label}</strong>
                      <TrackerAccountStatus
                        account={account}
                        session={session}
                        configured={configured}
                      />
                    </div>
                    <div className="tracker-modal-row-actions">
                      {account && sessionExpired ? (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          disabled={busy != null || !configured}
                          title="Reconnecter"
                          aria-label="Reconnecter"
                          onClick={() => void handleConnect(provider)}
                        >
                          <Link2 size={14} aria-hidden />
                          <span className="tracker-btn-label">Reconnecter</span>
                        </button>
                      ) : null}
                      {account ? (
                        <>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            disabled={
                              syncButtonsDisabled ||
                              sessionExpired ||
                              sessionChecking
                            }
                            title={
                              sessionExpired
                                ? "Reconnectez le compte avant de synchroniser"
                                : syncLocked
                                  ? "Une synchronisation est déjà en cours"
                                  : "Sync manga"
                            }
                            aria-label="Sync manga"
                            onClick={() => void handleSyncManga(provider)}
                          >
                            <RefreshCw size={14} aria-hidden />
                            <span className="tracker-btn-label">Sync manga</span>
                          </button>
                          {provider === "mal" ? (
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              disabled={
                                syncButtonsDisabled ||
                                sessionExpired ||
                                sessionChecking
                              }
                              title={
                                sessionExpired
                                  ? "Reconnectez le compte avant de synchroniser"
                                  : syncLocked
                                    ? "Une synchronisation est déjà en cours"
                                    : "Sync anime"
                              }
                              aria-label="Sync anime"
                              onClick={() => void handleSyncAnime()}
                            >
                              <RefreshCw size={14} aria-hidden />
                              <span className="tracker-btn-label">
                                Sync anime
                              </span>
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            disabled={busy != null}
                            title="Déconnecter"
                            aria-label="Déconnecter"
                            onClick={() => void handleDisconnect(provider)}
                          >
                            <Unlink size={14} aria-hidden />
                            <span className="tracker-btn-label">
                              Déconnecter
                            </span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          disabled={busy != null || !configured}
                          title="Connecter"
                          aria-label="Connecter"
                          onClick={() => void handleConnect(provider)}
                        >
                          <Link2 size={14} aria-hidden />
                          <span className="tracker-btn-label">Connecter</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {progress ? (
                    <div
                      className="tracker-sync-progress"
                      role="status"
                      aria-live="polite"
                    >
                      <div
                        className="tracker-sync-progress-bar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        role="progressbar"
                      >
                        <span
                          className={
                            progress.phase === "loading"
                              ? "tracker-sync-progress-fill tracker-sync-progress-fill--indeterminate"
                              : "tracker-sync-progress-fill"
                          }
                          style={
                            progress.phase === "loading"
                              ? undefined
                              : { width: `${percent}%` }
                          }
                        />
                      </div>
                      <p className="tracker-sync-progress-label">
                        {progress.total > 0
                          ? `${progress.current}/${progress.total}`
                          : "…"}
                        {" · "}
                        {progress.label}
                        {progress.createdCount != null &&
                        progress.createdCount > 0
                          ? ` · ${progress.createdCount} créé${progress.createdCount > 1 ? "s" : ""}`
                          : ""}
                      </p>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}

        {expiredProviders.length > 0 && !sessionAlertDismissed ? (
          <StickyAlert
            variant="warning"
            title="Session tracker expirée"
            onDismiss={() => setSessionAlertDismissed(true)}
          >
            {expiredProviders
              .map((provider) =>
                provider === "mal" ? "MyAnimeList" : "AniList",
              )
              .join(" et ")}{" "}
            {expiredProviders.length > 1
              ? "n'acceptent plus la session. Reconnectez les comptes concernés."
              : "n'accepte plus la session. Reconnectez le compte."}
          </StickyAlert>
        ) : null}
        {displayedError ? (
          <StickyAlert
            variant="error"
            title="Erreur de synchronisation"
            onDismiss={() => {
              setError(null);
              setLoadErrorDismissed(true);
            }}
          >
            {displayedError}
          </StickyAlert>
        ) : null}
        {info ? (
          <StickyAlert
            variant="info"
            title="Résultat"
            onDismiss={() => setInfo(null)}
          >
            {info}
          </StickyAlert>
        ) : null}
        {failureReport ? (
          <StickyAlert
            variant="error"
            title="Échecs détaillés"
            copyText={failureReport}
            onDismiss={() => setFailureReport(null)}
          >
            {failureReport}
          </StickyAlert>
        ) : null}
      </section>
    </div>
  );
}

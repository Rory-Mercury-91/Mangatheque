import { useMemo, useState } from "react";
import { Link2, Unlink } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import {
  isTrackerProviderConfigured,
  getTrackerConfigHelpMessage,
} from "@/services/tracker/trackerConfig";
import {
  startAniListOauth,
  startMalOauth,
} from "@/services/tracker/trackerOauthService";
import { getTrackerRedirectUrl } from "@/services/tracker/trackerRedirectService";
import { syncAllWorksFromTracker } from "@/services/tracker/trackerSyncService";
import { getTrackerSyncReport } from "@/services/tracker/trackerSyncReportStore";
import {
  runExclusiveTrackerSync,
  TrackerSyncBusyError,
} from "@/services/tracker/trackerAutoSync";
import { disconnectTrackerAccount } from "@/services/tracker/trackerTokenService";
import { useLinkedTrackerSessions } from "@/hooks/useLinkedTrackerSessions";
import { useTrackerSyncBusy } from "@/hooks/useTrackerSyncBusy";
import { TrackerAccountStatus } from "@/features/tracker/TrackerAccountStatus";
import type { TrackerProvider } from "@/types/tracker";
import "./TrackerModal.css";

export interface TrackerModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * @description Modale de liaison MAL / AniList pour le compte connecté.
 */
export function TrackerModal({ open, onClose }: TrackerModalProps) {
  const syncLocked = useTrackerSyncBusy();
  const {
    byProvider,
    sessions,
    loading,
    error: loadError,
    reload: load,
  } = useLinkedTrackerSessions(open);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const redirectUri = useMemo(() => getTrackerRedirectUrl(), []);
  const syncButtonsDisabled = busy != null || syncLocked;
  const displayedError = error ?? loadError;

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
        "Navigateur ouvert — validez l'autorisation. Sur mobile, l'app doit se rouvrir via mangatheque://. Si rien ne change, vérifiez que l'URI ci-dessous est bien la seule enregistrée chez MAL / AniList.",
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

  const handleSyncAll = async (provider: TrackerProvider) => {
    setBusy(`sync-${provider}`);
    setError(null);
    setInfo(null);
    try {
      const results = await runExclusiveTrackerSync(() =>
        syncAllWorksFromTracker(provider),
      );
      const applied = results.filter(
        (row) =>
          row.chaptersApplied != null ||
          row.volumesApplied != null ||
          (row.pushedProviders?.length ?? 0) > 0,
      ).length;
      const pushed = results.reduce(
        (sum, row) => sum + (row.pushedProviders?.length ?? 0),
        0,
      );
      const conflicts = getTrackerSyncReport()?.conflicts.length ?? 0;
      setInfo(
        `${applied} série${applied > 1 ? "s" : ""} synchronisée${applied > 1 ? "s" : ""} (${provider === "mal" ? "MAL" : "AniList"})${
          pushed > 0 ? ` · ${pushed} push tracker` : ""
        }${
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
            : "Synchronisation impossible.",
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      open={open}
      title="Trackers MAL / AniList"
      onClose={onClose}
      footer={
        <button type="button" className="btn-secondary" onClick={onClose}>
          Fermer
        </button>
      }
    >
      <div className="tracker-modal">
        <p className="tracker-modal-intro">
          Connectez MyAnimeList / AniList (comme sur Mihon). Un côté vide
          s&apos;aligne sur le côté rempli ; si les deux ont une progression
          différente, le conflit reste dans « Voir le résultat du suivi ».
        </p>

        <p className="tracker-modal-redirect">
          URI de redirection à enregistrer :{" "}
          <code>{redirectUri}</code>
        </p>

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
              return (
                <li key={provider} className="tracker-modal-row">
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
                        onClick={() => void handleConnect(provider)}
                      >
                        <Link2 size={14} aria-hidden />
                        Reconnecter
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
                                : undefined
                          }
                          onClick={() => void handleSyncAll(provider)}
                        >
                          Sync bibliothèque
                        </button>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          disabled={busy != null}
                          onClick={() => void handleDisconnect(provider)}
                        >
                          <Unlink size={14} aria-hidden />
                          Déconnecter
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={busy != null || !configured}
                        onClick={() => void handleConnect(provider)}
                      >
                        <Link2 size={14} aria-hidden />
                        Connecter
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {displayedError ? (
          <p className="tracker-modal-error" role="alert">
            {displayedError}
          </p>
        ) : null}
        {info ? <p className="tracker-modal-info">{info}</p> : null}
      </div>
    </Modal>
  );
}

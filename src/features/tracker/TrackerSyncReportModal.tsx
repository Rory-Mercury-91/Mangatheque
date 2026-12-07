import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { useTrackerSyncReport } from "@/hooks/useTrackerSyncReport";
import { resolveTrackerSyncConflict } from "@/services/tracker/trackerSyncService";
import type {
  TrackerSyncConflictItem,
  TrackerSyncReportSource,
} from "@/types/tracker";
import "@/features/works/WorkFormModal.css";
import "./TrackerSyncReportModal.css";

function sourceLabel(source: TrackerSyncReportSource): string {
  switch (source) {
    case "startup":
      return "Synchronisation automatique au démarrage";
    case "oauth":
      return "Synchronisation après connexion tracker";
    default:
      return "Synchronisation manuelle";
  }
}

function fieldLabel(field: TrackerSyncConflictItem["field"]): string {
  return field === "chapters" ? "Chapitres" : "Tomes";
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function conflictHint(item: TrackerSyncConflictItem): string {
  const emptied = item.local <= 0 && item.remote > 0;
  if (item.repeated && emptied) {
    return "Compteur remis à zéro dans l'app, alors que le tracker a encore une progression. Choisissez quelle valeur garder.";
  }
  if (item.repeated) {
    return "Déjà signalé. Garder l'app pousse sa valeur vers le tracker ; garder le tracker l'applique ici et rend la main aux API.";
  }
  if (emptied) {
    return "Vous avez vidé ce compteur dans l'app. Le tracker a encore une progression. Rien n'a été écrasé.";
  }
  return "Vous avez modifié ce compteur dans l'app, et le tracker a une autre valeur. Rien n'a été écrasé.";
}

/**
 * @description Modale du dernier rapport de suivi.
 * Elle ne s'ouvre seule que pour un conflit dû à une saisie manuelle.
 */
export function TrackerSyncReportModal() {
  const { report, modalOpen, close, conflictCount } = useTrackerSyncReport();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [bulkProgress, setBulkProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function resolve(
    item: TrackerSyncConflictItem,
    keep: "app" | "tracker",
  ) {
    const key = `${item.workId}:${item.field}`;
    setBusyKey(key);
    setError(null);
    try {
      await resolveTrackerSyncConflict({
        workId: item.workId,
        field: item.field,
        keep,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de trancher le conflit.",
      );
    } finally {
      setBusyKey(null);
    }
  }

  /**
   * @description Applique la progression du tracker à tous les conflits ouverts.
   */
  async function resolveAllTracker() {
    if (!report || report.conflicts.length === 0) return;
    const items = [...report.conflicts];
    setBulkProgress({ done: 0, total: items.length });
    setError(null);
    try {
      for (let index = 0; index < items.length; index += 1) {
        const item = items[index]!;
        await resolveTrackerSyncConflict({
          workId: item.workId,
          field: item.field,
          keep: "tracker",
        });
        setBulkProgress({ done: index + 1, total: items.length });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'appliquer le tracker pour toutes les séries.",
      );
    } finally {
      setBulkProgress(null);
    }
  }

  return (
    <Modal
      open={modalOpen}
      stacked
      wide
      title="Résultat du suivi"
      onClose={close}
      footer={
        <button type="button" className="btn-secondary" onClick={close}>
          Fermer
        </button>
      }
    >
      {!report ? (
        <p className="tracker-sync-report-empty">
          Aucune synchronisation récente. Lancez une sync manga depuis Trackers
          pour générer un rapport.
        </p>
      ) : (
        <>
          <p className="tracker-sync-report-meta">
            {sourceLabel(report.source)}
            {formatWhen(report.at) ? ` · ${formatWhen(report.at)}` : ""}
          </p>
          <div className="tracker-sync-report-summary" aria-label="Résumé">
            <span className="tracker-sync-report-chip">
              {report.pulled} tiré{report.pulled > 1 ? "s" : ""}
            </span>
            <span className="tracker-sync-report-chip">
              {report.pushed} poussé{report.pushed > 1 ? "s" : ""}
            </span>
            <span
              className={`tracker-sync-report-chip${
                conflictCount > 0 ? " tracker-sync-report-chip--warn" : ""
              }`}
            >
              {conflictCount} conflit{conflictCount > 1 ? "s" : ""}
            </span>
          </div>
          {conflictCount === 0 ? (
            <p className="tracker-sync-report-hint">
              Aucun conflit. Les compteurs tenus par MAL / AniList ont été
              alignés en silence. Une fenêtre n&apos;apparaît que si vous avez
              modifié un compteur dans l&apos;app.
            </p>
          ) : (
            <p className="tracker-sync-report-hint">
              Ces séries ont un compteur modifié dans l&apos;app, différent du
              tracker. Rien n&apos;est écrasé tant que vous ne choisissez pas.
            </p>
          )}
          {conflictCount > 0 ? (
            <div className="tracker-sync-report-bulk">
              <button
                type="button"
                className="btn-primary"
                disabled={busyKey != null || bulkProgress != null}
                onClick={() => void resolveAllTracker()}
              >
                {bulkProgress
                  ? `Application… ${bulkProgress.done}/${bulkProgress.total}`
                  : `Garder le tracker pour toutes les séries (${conflictCount})`}
              </button>
            </div>
          ) : null}
          {error ? (
            <p className="tracker-sync-report-error" role="alert">
              {error}
            </p>
          ) : null}
          {report.conflicts.length > 0 ? (
            <ul className="tracker-sync-report-list">
              {report.conflicts.map((item) => {
                const key = `${item.workId}:${item.field}`;
                const busy = busyKey === key;
                const locked = busyKey != null || bulkProgress != null;
                return (
                  <li
                    key={key}
                    className={`tracker-sync-report-card${
                      item.repeated ? " tracker-sync-report-card--repeated" : ""
                    }`}
                  >
                    <div className="tracker-sync-report-card-head">
                      <strong>{item.workTitle}</strong>
                      <span className="tracker-sync-report-field">
                        {fieldLabel(item.field)}
                      </span>
                    </div>
                    <p className="tracker-sync-report-counts">
                      App {item.local} · Tracker {item.remote}
                    </p>
                    <p className="tracker-sync-report-warn">{conflictHint(item)}</p>
                    <div className="tracker-sync-report-actions">
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={locked}
                        onClick={() => void resolve(item, "tracker")}
                      >
                        {busy
                          ? "Application…"
                          : `Garder le tracker (${item.remote})`}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={locked}
                        onClick={() => void resolve(item, "app")}
                      >
                        Garder l&apos;app ({item.local})
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </>
      )}
    </Modal>
  );
}

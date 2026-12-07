import { useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  isDashboardReady,
  notifyDashboardReady,
  onDashboardReady,
} from "@/services/dashboardReady";
import {
  isStartupSyncRunning,
  runStartupSyncPipeline,
  STARTUP_SYNC_DELAY_MS,
} from "@/services/startupSyncService";
import { isTrackerSyncBusy } from "@/services/tracker/trackerAutoSync";
import { scheduleIdleTask } from "@/utils/scheduleIdleTask";

/** Si le Dashboard ne signale jamais prêt (navigation ailleurs), on démarre quand même. */
const DASHBOARD_READY_FALLBACK_MS = 60_000;

/**
 * @description Lance la sync auto en arrière-plan, 20 s après le Dashboard prêt.
 * Aucune modale : l'application reste utilisable pendant les étapes.
 */
export function StartupSyncBootstrap() {
  const { session, loading: authLoading } = useAuth();
  const startedRef = useRef(false);

  useEffect(() => {
    if (authLoading || !session?.user) {
      return;
    }
    if (startedRef.current) {
      return;
    }

    let delayCancel: (() => void) | undefined;
    let cancelled = false;

    const startPipeline = () => {
      if (cancelled || startedRef.current) return;
      if (isStartupSyncRunning() || isTrackerSyncBusy()) {
        console.info(
          "Sync démarrage ignorée : une synchronisation est déjà en cours.",
        );
        return;
      }
      startedRef.current = true;
      void runStartupSyncPipeline().catch((error) => {
        console.warn("Sync démarrage impossible :", error);
      });
    };

    const unsubReady = onDashboardReady(() => {
      delayCancel = scheduleIdleTask(startPipeline, STARTUP_SYNC_DELAY_MS);
    });

    const fallbackCancel = scheduleIdleTask(() => {
      if (!isDashboardReady()) {
        notifyDashboardReady();
      }
    }, DASHBOARD_READY_FALLBACK_MS);

    return () => {
      cancelled = true;
      unsubReady();
      delayCancel?.();
      fallbackCancel();
    };
  }, [authLoading, session?.user?.id]);

  return null;
}

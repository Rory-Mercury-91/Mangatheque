import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { verifyTrackerSession } from "@/services/tracker/trackerSessionService";
import { fetchLinkedTrackerAccounts } from "@/services/tracker/trackerTokenService";
import type {
  TrackerProvider,
  TrackerSessionCheck,
  UserTrackerAccount,
} from "@/types/tracker";

type SessionMap = Partial<Record<TrackerProvider, TrackerSessionCheck>>;

/**
 * @description Charge les comptes MAL / AniList puis vérifie chaque session auprès de l'API.
 * @param enabled - False pour ne rien charger (modale fermée).
 */
export function useLinkedTrackerSessions(enabled = true) {
  const [accounts, setAccounts] = useState<UserTrackerAccount[]>([]);
  const [sessions, setSessions] = useState<SessionMap>({});
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const seqRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const debounceRef = useRef<number | null>(null);

  const load = useCallback(async () => {
    if (!enabled) {
      return;
    }

    const seq = ++seqRef.current;
    if (!hasLoadedRef.current) {
      setLoading(true);
    }
    setError(null);

    try {
      const nextAccounts = await fetchLinkedTrackerAccounts();
      if (seq !== seqRef.current) {
        return;
      }
      setAccounts(nextAccounts);
      hasLoadedRef.current = true;
      setLoading(false);

      if (nextAccounts.length === 0) {
        setSessions({});
        setChecking(false);
        return;
      }

      const pending: SessionMap = {};
      for (const account of nextAccounts) {
        pending[account.provider] = {
          provider: account.provider,
          state: "checking",
          username: account.externalUsername,
          message: null,
        };
      }
      setSessions(pending);
      setChecking(true);

      const results = await Promise.all(
        nextAccounts.map((account) => verifyTrackerSession(account.provider)),
      );
      if (seq !== seqRef.current) {
        return;
      }

      const nextSessions: SessionMap = {};
      for (const result of results) {
        nextSessions[result.provider] = result;
      }
      setSessions(nextSessions);

      const refreshedAccounts = await fetchLinkedTrackerAccounts();
      if (seq !== seqRef.current) {
        return;
      }
      setAccounts(refreshedAccounts);
    } catch (err) {
      if (seq !== seqRef.current) {
        return;
      }
      setError(err instanceof Error ? err.message : "Chargement impossible.");
    } finally {
      if (seq === seqRef.current) {
        setLoading(false);
        setChecking(false);
      }
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    void load();
  }, [enabled, load]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const refresh = () => {
      if (document.visibilityState === "hidden") {
        return;
      }
      if (debounceRef.current != null) {
        window.clearTimeout(debounceRef.current);
      }
      debounceRef.current = window.setTimeout(() => {
        void load();
      }, 400);
    };

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      if (debounceRef.current != null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [enabled, load]);

  const byProvider = useMemo(() => {
    const map = new Map<TrackerProvider, UserTrackerAccount>();
    for (const account of accounts) {
      map.set(account.provider, account);
    }
    return map;
  }, [accounts]);

  const expiredProviders = useMemo(
    () =>
      accounts
        .filter((account) => sessions[account.provider]?.state === "expired")
        .map((account) => account.provider),
    [accounts, sessions],
  );

  return {
    accounts,
    byProvider,
    sessions,
    loading,
    checking,
    error,
    expiredProviders,
    reload: load,
  };
}

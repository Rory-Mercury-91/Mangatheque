import type {
  TrackerSessionCheck,
  UserTrackerAccount,
} from "@/types/tracker";

export interface TrackerAccountStatusProps {
  account: UserTrackerAccount | undefined;
  session: TrackerSessionCheck | undefined;
  configured: boolean;
}

/**
 * @description Libellé d'état d'un compte tracker après vérification API.
 */
export function TrackerAccountStatus({
  account,
  session,
  configured,
}: TrackerAccountStatusProps) {
  if (!account) {
    return (
      <span className="tracker-modal-unlinked">
        {configured ? "Non lié" : "Clé API absente"}
      </span>
    );
  }

  if (!session || session.state === "checking") {
    return <span className="tracker-modal-unlinked">Vérification…</span>;
  }

  if (session.state === "expired") {
    return <span className="tracker-modal-expired">Session expirée</span>;
  }

  const username = session.username ?? account.externalUsername;
  const suffix =
    session.state === "unknown" ? " · vérification impossible" : "";
  const className =
    session.state === "unknown"
      ? "tracker-modal-unlinked"
      : "tracker-modal-linked";

  return (
    <span className={className}>
      Lié
      {username ? ` · ${username}` : ""}
      {suffix}
    </span>
  );
}

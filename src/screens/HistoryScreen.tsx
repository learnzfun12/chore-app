import { useSession } from '../auth/session';
import { useLedgerHistory } from '../lib/queries/ledger';
import { useMembers } from '../lib/queries/members';

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function HistoryScreen({ household = false }: { household?: boolean }) {
  const { member } = useSession();
  const { data: entries = [], isLoading } = useLedgerHistory(member?.id, { household });
  const { data: members = [] } = useMembers();
  const nameById = Object.fromEntries(members.map((m) => [m.id, m.name]));

  return (
    <>
      <div className="section-title">{household ? 'Household points history' : 'Points history'}</div>
      {isLoading && <div className="empty">Loading…</div>}
      {!isLoading && entries.length === 0 && <div className="empty">No activity yet</div>}
      {entries.map((entry) => (
        <div className="ledger-row" key={entry.id}>
          <div>
            <div className="ledger-label">
              {entry.label}
              {household ? ` · ${nameById[entry.user_id] ?? ''}` : ''}
            </div>
            <div className="ledger-time">{formatTimestamp(entry.created_at)}</div>
          </div>
          <div className={`ledger-amount ${entry.amount >= 0 ? 'positive' : 'negative'}`}>
            {entry.amount >= 0 ? '+' : ''}
            {entry.amount}
          </div>
        </div>
      ))}
    </>
  );
}

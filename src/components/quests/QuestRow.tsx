import type { Chore } from '../../types/domain';

const RECURRENCE_LABEL: Record<Chore['recurrence'], string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  once: 'One-time',
};

interface QuestRowProps {
  chore: Chore;
  role: 'admin' | 'member';
  onComplete: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function QuestRow({ chore, role, onComplete, onApprove, onReject }: QuestRowProps) {
  let checkEl: JSX.Element;
  if (role === 'member') {
    if (chore.status === 'open') {
      checkEl = <button className="quest-check" onClick={() => onComplete(chore.id)} aria-label="Mark complete" />;
    } else if (chore.status === 'pending') {
      checkEl = (
        <div className="quest-check pending static">…</div>
      );
    } else {
      checkEl = <div className="quest-check checked static">✓</div>;
    }
  } else {
    checkEl =
      chore.status === 'approved' ? (
        <div className="quest-check checked static">✓</div>
      ) : (
        <div className="quest-check static" style={{ borderColor: 'var(--line)' }} />
      );
  }

  const showApproval = role === 'admin' && chore.status === 'pending';

  return (
    <div className={`quest${chore.status === 'approved' ? ' done' : ''}`}>
      {checkEl}
      <div className="quest-body">
        <div className="quest-title">{chore.title}</div>
        <div className="quest-meta">
          {RECURRENCE_LABEL[chore.recurrence]}
          {chore.status === 'pending' ? ' · Waiting for approval' : ''}
        </div>
      </div>
      {showApproval ? (
        <div>
          <button className="approve-btn" onClick={() => onApprove(chore.id)}>
            Approve
          </button>
          <button className="reject-btn" onClick={() => onReject(chore.id)}>
            Redo
          </button>
        </div>
      ) : (
        <div className="quest-points">+{chore.points_value}</div>
      )}
    </div>
  );
}

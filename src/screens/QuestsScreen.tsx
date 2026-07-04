import { useNavigate } from 'react-router-dom';
import { useSession } from '../auth/session';
import { useApproveChore, useChores, useCompleteChore, useRejectChore } from '../lib/queries/chores';
import { useToast } from '../components/toast/Toast';
import QuestRow from '../components/quests/QuestRow';

export default function QuestsScreen() {
  const { member } = useSession();
  const { data: chores = [] } = useChores();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const complete = useCompleteChore();
  const approve = useApproveChore();
  const reject = useRejectChore();

  if (!member) return null;

  const visible = member.role === 'member' ? chores.filter((c) => c.assigned_to === member.id) : chores;

  return (
    <>
      <div className="section-title">
        All quests <span className="count">{visible.length}</span>
      </div>
      {visible.length === 0 ? (
        <div className="empty">No quests yet</div>
      ) : (
        visible.map((chore) => (
          <QuestRow
            key={chore.id}
            chore={chore}
            role={member.role}
            onComplete={(id) => complete.mutate(id, { onSuccess: () => showToast('Sent to parent for approval ✋') })}
            onApprove={(id) =>
              approve.mutate(id, { onSuccess: () => showToast(`+${chore.points_value} sparks approved ⚡`) })
            }
            onReject={(id) => reject.mutate(id, { onSuccess: () => showToast('Sent back — needs redoing') })}
          />
        ))
      )}
      {member.role === 'admin' && (
        <button className="add-fab inline" onClick={() => navigate('/quests/new')}>
          + New quest
        </button>
      )}
    </>
  );
}

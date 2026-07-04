import { useSession } from '../auth/session';
import { useChores, useApproveChore, useCompleteChore, useRejectChore } from '../lib/queries/chores';
import { usePrizes } from '../lib/queries/prizes';
import { useBalance } from '../lib/queries/ledger';
import { useToast } from '../components/toast/Toast';
import BalanceCard from '../components/home/BalanceCard';
import QuestRow from '../components/quests/QuestRow';

export default function HomeScreen() {
  const { member } = useSession();
  const { data: chores = [] } = useChores();
  const { data: prizes = [] } = usePrizes();
  const { data: balance = 0 } = useBalance(member?.id);
  const { showToast } = useToast();

  const complete = useCompleteChore();
  const approve = useApproveChore();
  const reject = useRejectChore();

  if (!member) return null;

  const relevant = member.role === 'member' ? chores.filter((c) => c.assigned_to === member.id) : chores;
  const todays = relevant.filter((c) => c.status !== 'approved').slice(0, 4);

  const goalPrize =
    [...prizes].filter((p) => p.point_cost > balance).sort((a, b) => a.point_cost - b.point_cost)[0] ?? null;

  return (
    <>
      <BalanceCard balance={balance} goalPrize={goalPrize} />
      <div className="section-title">
        Today&rsquo;s quests <span className="count">{todays.length}</span>
      </div>
      {todays.length === 0 ? (
        <div className="empty">All quests done for today ✨</div>
      ) : (
        todays.map((chore) => (
          <QuestRow
            key={chore.id}
            chore={chore}
            role={member.role}
            onComplete={(id) => complete.mutate(id, { onSuccess: () => showToast('Sent to parent for approval ✋') })}
            onApprove={(id) =>
              approve.mutate(id, {
                onSuccess: () => showToast(`+${chore.points_value} sparks approved ⚡`),
              })
            }
            onReject={(id) => reject.mutate(id, { onSuccess: () => showToast('Sent back — needs redoing') })}
          />
        ))
      )}
    </>
  );
}

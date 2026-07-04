import { useNavigate } from 'react-router-dom';
import { useSession } from '../auth/session';
import { usePrizes, useRedeemPrize } from '../lib/queries/prizes';
import { useBalance } from '../lib/queries/ledger';
import { useToast } from '../components/toast/Toast';
import RewardGrid from '../components/rewards/RewardGrid';

export default function RewardsScreen() {
  const { member } = useSession();
  const { data: prizes = [] } = usePrizes();
  const { data: balance = 0 } = useBalance(member?.id);
  const redeem = useRedeemPrize();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!member) return null;

  function handleRedeem(prizeId: string) {
    const prize = prizes.find((p) => p.id === prizeId);
    if (!prize) return;
    redeem.mutate(prizeId, {
      onSuccess: () => showToast(`Redeemed: ${prize.title} 🎉`),
      onError: (err: unknown) => showToast(err instanceof Error ? err.message : 'Could not redeem'),
    });
  }

  return (
    <>
      <div className="section-title">
        Reward store <span className="count">{prizes.length}</span>
      </div>
      {prizes.length === 0 ? (
        <div className="empty">No rewards yet</div>
      ) : (
        <RewardGrid
          prizes={prizes}
          balance={balance}
          onRedeem={handleRedeem}
          redeemingId={redeem.isPending ? redeem.variables : undefined}
        />
      )}
      {member.role === 'admin' && (
        <button className="add-fab inline" onClick={() => navigate('/rewards/new')}>
          + New reward
        </button>
      )}
    </>
  );
}

import type { Prize } from '../../types/domain';

interface RewardGridProps {
  prizes: Prize[];
  balance: number;
  onRedeem: (id: string) => void;
  redeemingId?: string;
}

export default function RewardGrid({ prizes, balance, onRedeem, redeemingId }: RewardGridProps) {
  return (
    <div className="rewards-grid">
      {prizes.map((prize) => {
        const affordable = balance >= prize.point_cost;
        return (
          <div className="reward" key={prize.id}>
            <div className="reward-emoji">{prize.image}</div>
            <div className="reward-title">{prize.title}</div>
            <div className="reward-cost">{prize.point_cost} ⚡</div>
            <button
              className="redeem-btn"
              disabled={!affordable || redeemingId === prize.id}
              onClick={() => onRedeem(prize.id)}
            >
              {affordable ? 'Redeem' : `Need ${prize.point_cost - balance} more`}
            </button>
          </div>
        );
      })}
    </div>
  );
}

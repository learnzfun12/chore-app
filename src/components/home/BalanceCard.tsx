import type { Prize } from '../../types/domain';

interface BalanceCardProps {
  balance: number;
  goalPrize: Prize | null;
}

export default function BalanceCard({ balance, goalPrize }: BalanceCardProps) {
  const pct = goalPrize ? Math.min(100, Math.round((balance / goalPrize.point_cost) * 100)) : 100;

  let goalText: JSX.Element | string;
  if (!goalPrize) {
    goalText = 'No rewards in the store yet ✨';
  } else if (balance < goalPrize.point_cost) {
    goalText = (
      <>
        <b>{goalPrize.point_cost - balance} sparks</b> to {goalPrize.title} {goalPrize.image}
      </>
    );
  } else {
    goalText = 'Goal reached — go redeem! 🎉';
  }

  return (
    <div className="balance-card">
      <div className="label">SPARK BALANCE</div>
      <div className="amount">
        {balance} <span className="unit">⚡ sparks</span>
      </div>
      <div className="trail">
        <div className="trail-track">
          <div className="trail-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="trail-goal">{goalText}</div>
    </div>
  );
}

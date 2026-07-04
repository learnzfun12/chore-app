import { Link } from 'react-router-dom';
import { useChores } from '../lib/queries/chores';
import { usePrizes } from '../lib/queries/prizes';
import { useMembers } from '../lib/queries/members';
import CreateMemberForm from '../components/manage/CreateMemberForm';

export default function ManageScreen() {
  const { data: chores = [] } = useChores();
  const { data: prizes = [] } = usePrizes();
  const { data: members = [] } = useMembers();

  return (
    <>
      <div className="section-title">
        Quests <span className="count">{chores.length}</span>
      </div>
      {chores.map((c) => (
        <Link key={c.id} to={`/quests/${c.id}/edit`} className="quest" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quest-body">
            <div className="quest-title">{c.title}</div>
            <div className="quest-meta">{c.status}</div>
          </div>
          <div className="quest-points">+{c.points_value}</div>
        </Link>
      ))}

      <div className="section-title">
        Rewards <span className="count">{prizes.length}</span>
      </div>
      {prizes.map((p) => (
        <Link key={p.id} to={`/rewards/${p.id}/edit`} className="quest" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="quest-body">
            <div className="quest-title">
              {p.image} {p.title}
            </div>
            <div className="quest-meta">{p.fulfillment_type}</div>
          </div>
          <div className="quest-points">{p.point_cost} ⚡</div>
        </Link>
      ))}

      <div className="section-title">
        Family members <span className="count">{members.length}</span>
      </div>
      {members.map((m) => (
        <div className="quest" key={m.id}>
          <div className="avatar">{m.avatar}</div>
          <div className="quest-body">
            <div className="quest-title">{m.name}</div>
            <div className="quest-meta">{m.role === 'admin' ? 'Parent' : 'Kid'}</div>
          </div>
        </div>
      ))}
      <CreateMemberForm />

      <div className="section-title">Household</div>
      <Link to="/manage/history" className="form-submit" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
        All points history
      </Link>
    </>
  );
}

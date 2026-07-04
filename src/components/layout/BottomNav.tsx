import { NavLink } from 'react-router-dom';
import { useSession } from '../../auth/session';
import { useChores } from '../../lib/queries/chores';

export default function BottomNav() {
  const { member } = useSession();
  const { data: chores } = useChores();
  const pendingCount = member?.role === 'admin' ? (chores ?? []).filter((c) => c.status === 'pending').length : 0;

  return (
    <nav className="navbar">
      <NavLink to="/home" className={({ isActive }) => `navbtn${isActive ? ' active' : ''}`}>
        <span className="icon">🏠</span>Home
      </NavLink>
      <NavLink to="/quests" className={({ isActive }) => `navbtn${isActive ? ' active' : ''}`}>
        <span className="icon">🗺️</span>Quests
        {pendingCount > 0 && <span className="badge">{pendingCount}</span>}
      </NavLink>
      <NavLink to="/rewards" className={({ isActive }) => `navbtn${isActive ? ' active' : ''}`}>
        <span className="icon">🎁</span>Rewards
      </NavLink>
      {member?.role === 'admin' && (
        <NavLink to="/manage" className={({ isActive }) => `navbtn${isActive ? ' active' : ''}`}>
          <span className="icon">🛠️</span>Manage
        </NavLink>
      )}
    </nav>
  );
}

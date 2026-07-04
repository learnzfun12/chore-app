import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import { useSession } from '../../auth/session';
import { useRecurringReset } from '../../lib/queries/useRecurringReset';
import { useRealtimeSync } from '../../lib/realtime';

export default function AppLayout() {
  const { member } = useSession();
  useRecurringReset(!!member);
  useRealtimeSync(!!member);

  return (
    <div className="app-shell">
      <TopBar />
      <div className="content">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

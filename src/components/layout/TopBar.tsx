import { useState } from 'react';
import { useSession } from '../../auth/session';
import ProfileSheet from '../profile/ProfileSheet';

export default function TopBar() {
  const { member } = useSession();
  const [sheetOpen, setSheetOpen] = useState(false);

  if (!member) return null;

  return (
    <div className="topbar">
      <button className="who" onClick={() => setSheetOpen(true)}>
        <div className="avatar">{member.avatar}</div>
        <div>
          <div className="who-name">{member.name}</div>
          <div className="who-role">{member.role === 'admin' ? 'Approving & managing' : 'Kid mode'}</div>
        </div>
      </button>
      {sheetOpen && <ProfileSheet onClose={() => setSheetOpen(false)} />}
    </div>
  );
}

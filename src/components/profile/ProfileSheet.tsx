import { useNavigate } from 'react-router-dom';
import { useSession } from '../../auth/session';

export default function ProfileSheet({ onClose }: { onClose: () => void }) {
  const { member, logout } = useSession();
  const navigate = useNavigate();

  if (!member) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(22,48,44,0.35)',
        zIndex: 40,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          marginTop: 80,
          background: 'var(--card)',
          borderRadius: 20,
          padding: 20,
          width: 260,
          boxShadow: '0 20px 40px -12px rgba(22,48,44,0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div className="avatar">{member.avatar}</div>
          <div>
            <div className="who-name">{member.name}</div>
            <div className="who-role">{member.role === 'admin' ? 'Parent' : 'Kid mode'}</div>
          </div>
        </div>
        <button
          className="form-submit"
          style={{ marginBottom: 8 }}
          onClick={() => {
            onClose();
            navigate('/history');
          }}
        >
          Points history
        </button>
        <button
          className="form-submit"
          style={{ background: 'var(--coral-deep)' }}
          onClick={() => {
            onClose();
            logout();
          }}
        >
          Switch profile
        </button>
      </div>
    </div>
  );
}

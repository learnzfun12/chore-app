import { useState } from 'react';
import { useCreateMember } from '../../lib/queries/members';
import { useToast } from '../toast/Toast';
import type { MemberRole } from '../../types/domain';

const AVATAR_CHOICES = ['🙂', '🧒', '👧', '👦', '🧑', '👩', '👨', '🐯', '🦊', '🐼'];

export default function CreateMemberForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_CHOICES[0]);
  const [role, setRole] = useState<MemberRole>('member');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const createMember = useCreateMember();
  const { showToast } = useToast();

  if (!open) {
    return (
      <button className="add-fab inline" onClick={() => setOpen(true)}>
        + Add family member
      </button>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required');
    if (!/^\d{4,6}$/.test(pin)) return setError('PIN must be 4-6 digits');

    setError(null);
    try {
      await createMember.mutateAsync({ name: name.trim(), avatar, role, pin });
      showToast(`${name.trim()} added ✨`);
      setName('');
      setPin('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add member');
    }
  }

  return (
    <form className="form-screen" style={{ padding: '16px 0' }} onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="memberName">Name</label>
        <input id="memberName" type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="form-field">
        <label>Avatar</label>
        <div className="segmented" style={{ flexWrap: 'wrap' }}>
          {AVATAR_CHOICES.map((a) => (
            <button type="button" key={a} className={avatar === a ? 'active' : ''} onClick={() => setAvatar(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>
      <div className="form-field">
        <label>Role</label>
        <div className="segmented">
          <button type="button" className={role === 'member' ? 'active' : ''} onClick={() => setRole('member')}>
            Kid
          </button>
          <button type="button" className={role === 'admin' ? 'active' : ''} onClick={() => setRole('admin')}>
            Parent
          </button>
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="memberPin">PIN (4-6 digits)</label>
        <input
          id="memberPin"
          type="text"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
      </div>
      {error && <div className="form-error">{error}</div>}
      <button className="form-submit" type="submit" disabled={createMember.isPending}>
        Add member
      </button>
    </form>
  );
}

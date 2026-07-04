import { useState } from 'react';
import { useMembers } from '../lib/queries/members';
import { useSession } from '../auth/session';
import type { Member } from '../types/domain';

const PIN_LENGTH = 4;

export default function ProfilePickerScreen() {
  const { data: members, isLoading } = useMembers();
  const { login } = useSession();
  const [selected, setSelected] = useState<Member | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  async function submitPin(nextPin: string) {
    if (!selected) return;
    setVerifying(true);
    setError(null);
    const result = await login(selected.id, nextPin);
    setVerifying(false);
    if (result.error) {
      setError(result.error);
      setPin('');
      return;
    }
  }

  function handleDigit(digit: string) {
    if (verifying || pin.length >= PIN_LENGTH) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    if (nextPin.length === PIN_LENGTH) {
      submitPin(nextPin);
    }
  }

  function handleBackspace() {
    setPin((p) => p.slice(0, -1));
    setError(null);
  }

  if (selected) {
    return (
      <div className="picker-screen">
        <div className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>
          {selected.avatar}
        </div>
        <h1 className="picker-title">Hi {selected.name}, enter your PIN</h1>
        <div className="pin-dots">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <div key={i} className={`pin-dot${i < pin.length ? ' filled' : ''}`} />
          ))}
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="pin-pad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} onClick={() => handleDigit(d)} disabled={verifying}>
              {d}
            </button>
          ))}
          <button onClick={() => setSelected(null)} disabled={verifying}>
            ←
          </button>
          <button onClick={() => handleDigit('0')} disabled={verifying}>
            0
          </button>
          <button onClick={handleBackspace} disabled={verifying}>
            ⌫
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="picker-screen">
      <h1 className="picker-title">Who&rsquo;s there?</h1>
      {isLoading && <p>Loading profiles…</p>}
      <div className="picker-grid">
        {members?.map((m) => (
          <div key={m.id} className="picker-card" onClick={() => setSelected(m)}>
            <div className="avatar">{m.avatar}</div>
            <div className="who-name">{m.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

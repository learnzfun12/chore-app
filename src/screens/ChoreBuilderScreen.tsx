import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../auth/session';
import { useChores, useCreateChore, useUpdateChore } from '../lib/queries/chores';
import { useMembers } from '../lib/queries/members';
import { useToast } from '../components/toast/Toast';
import type { ChoreRecurrence } from '../types/domain';

const RECURRENCES: ChoreRecurrence[] = ['once', 'daily', 'weekly'];
const RECURRENCE_LABEL: Record<ChoreRecurrence, string> = { once: 'Once', daily: 'Daily', weekly: 'Weekly' };

export default function ChoreBuilderScreen() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { member } = useSession();
  const { data: chores = [] } = useChores();
  const { data: members = [] } = useMembers();
  const createChore = useCreateChore();
  const updateChore = useUpdateChore();
  const { showToast } = useToast();

  const existing = isEdit ? chores.find((c) => c.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [points, setPoints] = useState(existing?.points_value ?? 10);
  const [assignedTo, setAssignedTo] = useState(existing?.assigned_to ?? members[0]?.id ?? '');
  const [recurrence, setRecurrence] = useState<ChoreRecurrence>(existing?.recurrence ?? 'once');
  const [dueDate, setDueDate] = useState(existing?.due_date ?? '');
  const [error, setError] = useState<string | null>(null);

  if (!member || member.role !== 'admin') return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError('Title is required');
    if (!assignedTo) return setError('Assign this quest to someone');
    if (recurrence === 'once' && !dueDate) return setError('Pick a due date for a one-time quest');

    setError(null);
    const input = {
      title: title.trim(),
      description: description.trim() || null,
      points_value: points,
      assigned_to: assignedTo,
      recurrence,
      due_date: dueDate || null,
      created_by: member!.id,
      household_id: member!.household_id,
    };

    try {
      if (isEdit && existing) {
        await updateChore.mutateAsync({ id: existing.id, ...input });
        showToast('Quest updated');
      } else {
        await createChore.mutateAsync(input);
        showToast('Quest created ✨');
      }
      navigate('/quests');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save quest');
    }
  }

  return (
    <div className="form-screen">
      <div className="section-title">{isEdit ? 'Edit quest' : 'New quest'}</div>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description (optional)</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </div>
        <div className="form-field">
          <label htmlFor="points">Sparks awarded</label>
          <input
            id="points"
            type="number"
            min={1}
            max={999}
            value={points}
            onChange={(e) => setPoints(Number(e.target.value))}
          />
        </div>
        <div className="form-field">
          <label htmlFor="assignee">Assigned to</label>
          <select id="assignee" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Recurrence</label>
          <div className="segmented">
            {RECURRENCES.map((r) => (
              <button
                type="button"
                key={r}
                className={recurrence === r ? 'active' : ''}
                onClick={() => setRecurrence(r)}
              >
                {RECURRENCE_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="dueDate">Due date{recurrence !== 'once' ? ' (optional)' : ''}</label>
          <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="form-submit" type="submit" disabled={createChore.isPending || updateChore.isPending}>
          {isEdit ? 'Save changes' : 'Create quest'}
        </button>
      </form>
    </div>
  );
}

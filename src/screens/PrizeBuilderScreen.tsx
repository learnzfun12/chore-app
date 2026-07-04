import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../auth/session';
import { usePrizes, useCreatePrize, useUpdatePrize } from '../lib/queries/prizes';
import { useToast } from '../components/toast/Toast';
import type { FulfillmentType } from '../types/domain';

export default function PrizeBuilderScreen() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { member } = useSession();
  const { data: prizes = [] } = usePrizes();
  const createPrize = useCreatePrize();
  const updatePrize = useUpdatePrize();
  const { showToast } = useToast();

  const existing = isEdit ? prizes.find((p) => p.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [cost, setCost] = useState(existing?.point_cost ?? 30);
  const [unlimited, setUnlimited] = useState(existing ? existing.stock_limit === null : true);
  const [stock, setStock] = useState(existing?.stock_limit ?? 1);
  const [fulfillment, setFulfillment] = useState<FulfillmentType>(existing?.fulfillment_type ?? 'manual');
  const [image, setImage] = useState(existing?.image ?? '🎁');
  const [error, setError] = useState<string | null>(null);

  if (!member || member.role !== 'admin') return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError('Title is required');
    if (cost <= 0) return setError('Point cost must be positive');

    setError(null);
    const input = {
      title: title.trim(),
      description: description.trim() || null,
      point_cost: cost,
      stock_limit: unlimited ? null : stock,
      fulfillment_type: fulfillment,
      image: image.trim() || '🎁',
      created_by: member!.id,
      household_id: member!.household_id,
    };

    try {
      if (isEdit && existing) {
        await updatePrize.mutateAsync({ id: existing.id, ...input });
        showToast('Reward updated');
      } else {
        await createPrize.mutateAsync(input);
        showToast('Reward added 🎁');
      }
      navigate('/rewards');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reward');
    }
  }

  return (
    <div className="form-screen">
      <div className="section-title">{isEdit ? 'Edit reward' : 'New reward'}</div>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="image">Emoji</label>
          <input id="image" type="text" value={image} onChange={(e) => setImage(e.target.value)} maxLength={4} />
        </div>
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description (optional)</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </div>
        <div className="form-field">
          <label htmlFor="cost">Spark cost</label>
          <input id="cost" type="number" min={1} value={cost} onChange={(e) => setCost(Number(e.target.value))} />
        </div>
        <div className="form-field">
          <label>Stock</label>
          <div className="checkbox-row">
            <input
              id="unlimited"
              type="checkbox"
              checked={unlimited}
              onChange={(e) => setUnlimited(e.target.checked)}
            />
            <label htmlFor="unlimited">Unlimited</label>
          </div>
          {!unlimited && (
            <input type="number" min={0} value={stock} onChange={(e) => setStock(Number(e.target.value))} />
          )}
        </div>
        <div className="form-field">
          <label>Fulfillment</label>
          <div className="segmented">
            <button type="button" className={fulfillment === 'auto' ? 'active' : ''} onClick={() => setFulfillment('auto')}>
              Auto
            </button>
            <button
              type="button"
              className={fulfillment === 'manual' ? 'active' : ''}
              onClick={() => setFulfillment('manual')}
            >
              Manual
            </button>
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="form-submit" type="submit" disabled={createPrize.isPending || updatePrize.isPending}>
          {isEdit ? 'Save changes' : 'Add reward'}
        </button>
      </form>
    </div>
  );
}

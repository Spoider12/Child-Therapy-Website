import { useState } from 'react';
import DataTable from '../components/DataTable';
import Toolbar from '../components/Toolbar';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export default function Testimonials({
  testimonials,
  onCreate,
  onSyncGoogle,
  onToggle,
  onDelete,
  loading,
}) {
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    rating: 5,
    source: 'google',
    timeLabel: '',
    review: '',
    visible: true,
  });

  const rows = testimonials.filter((item) =>
    `${item.name} ${item.review} ${item.source || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const save = async () => {
    if (!form.name || !form.review) {
      return notify('Client name and review are required.', 'error');
    }
    setSaving(true);
    try {
      await onCreate(form);
      setForm({
        name: '',
        rating: 5,
        source: 'google',
        timeLabel: '',
        review: '',
        visible: true,
      });
      notify('Testimonial added to MongoDB.');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const syncGoogle = async () => {
    if (!onSyncGoogle) return;
    setSyncing(true);
    try {
      const result = await onSyncGoogle();
      notify(result?.message || 'Synced reviews from Google Business Profile.');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const toggle = async (row) => {
    try {
      await onToggle(row);
      notify('Visibility updated.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const remove = async (row) => {
    try {
      await onDelete(row);
      notify('Testimonial deleted.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <div className="page-stack">
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <h2>Google Reviews &amp; Testimonials</h2>
            <span>Add parent reviews manually or sync from your Google Business Profile</span>
          </div>
          {onSyncGoogle && (
            <button
              type="button"
              className="primary-btn"
              onClick={syncGoogle}
              disabled={syncing}
            >
              {syncing ? 'Syncing Google...' : 'Sync from Google'}
            </button>
          )}
        </div>
        <div className="form-grid">
          <input
            placeholder="Parent / Reviewer name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <select
            value={form.rating}
            onChange={(event) => setForm({ ...form, rating: event.target.value })}
          >
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} Stars
              </option>
            ))}
          </select>
          <select
            value={form.source}
            onChange={(event) => setForm({ ...form, source: event.target.value })}
          >
            <option value="google">Google Business Review</option>
            <option value="clinic">Direct Clinic Feedback</option>
          </select>
          <input
            placeholder="Review date label (e.g. 2 months ago)"
            value={form.timeLabel}
            onChange={(event) => setForm({ ...form, timeLabel: event.target.value })}
          />
          <label className="inline-check">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(event) => setForm({ ...form, visible: event.target.checked })}
            />
            Show on website
          </label>
          <textarea
            placeholder="Paste the exact parent review text"
            value={form.review}
            onChange={(event) => setForm({ ...form, review: event.target.value })}
          />
          <button className="primary-btn" onClick={save} disabled={saving}>
            {saving ? 'Adding...' : 'Add Review'}
          </button>
        </div>
      </section>
      <section className="panel">
        <Toolbar search={search} onSearch={setSearch} />
        {loading && <div className="empty-state">Loading live testimonials...</div>}
        <DataTable
          rows={rows}
          columns={[
            { key: 'name', label: 'Reviewer' },
            {
              key: 'source',
              label: 'Source',
              render: (row) => (row.source === 'google' ? 'Google' : 'Clinic'),
            },
            { key: 'rating', label: 'Rating', render: (row) => `${row.rating}/5` },
            { key: 'review', label: 'Review' },
            {
              key: 'visible',
              label: 'Visibility',
              render: (row) => (
                <StatusBadge value={row.visible ? 'Visible' : 'Hidden'} />
              ),
            },
          ]}
          actions={(row) => (
            <>
              <button onClick={() => toggle(row)}>Toggle</button>
              <button onClick={() => remove(row)}>Delete</button>
            </>
          )}
        />
      </section>
    </div>
  );
}

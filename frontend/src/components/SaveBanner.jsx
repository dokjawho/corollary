import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { clearGuestRoadmap } from '../storage';
import { BookmarkPlus, X, Sparkles, Loader2 } from 'lucide-react';

// Shown only while a roadmap exists in this browser but not on the server.
export default function SaveBanner({ roadmapId, answers, items, onSaved }) {
  const { user, openAuthModal } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (roadmapId || dismissed) return null;

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await api.saveRoadmap(
        answers,
        items.map((i) => ({ resource_id: i.resource_id, status: i.status }))
      );
      if (res.success) {
        clearGuestRoadmap();
        onSaved(res.roadmap_id);
      } else {
        setError(res.error || 'Could not save the roadmap.');
      }
    } catch (e) {
      setError('Could not reach the server. Your roadmap is still safe in this browser.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (user) save();
    else openAuthModal('register', () => save());
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(6, 182, 212, 0.12) 100%)',
      border: '1px solid rgba(99, 102, 241, 0.3)',
      borderRadius: '12px',
      padding: '1rem 1.25rem',
      marginBottom: '2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
          <BookmarkPlus size={18} />
        </div>
        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.15rem' }}>
            This roadmap lives only in this browser
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>
            {user
              ? 'Save it to your account to keep your progress across devices.'
              : 'Create a free account to keep it across devices. Until then it stays here.'}
          </p>
          {error && <p style={{ fontSize: '0.8rem', color: '#f87171', margin: '0.3rem 0 0' }}>{error}</p>}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
        <button onClick={handleSaveClick} disabled={saving} className="btn btn-sm btn-primary">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {user ? 'Save to my account' : 'Save roadmap'}
        </button>
        <button
          onClick={() => setDismissed(true)}
          title="Hide"
          style={{ background: 'transparent', color: 'var(--text-dim)', padding: '0.4rem', borderRadius: '6px', display: 'flex', alignItems: 'center' }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { loadGuestRoadmap } from '../storage';
import { Bookmark, Calendar, ArrowRight, Loader2, Sparkles, Laptop } from 'lucide-react';

// The roadmap a guest generated. It lives in this browser only and is not on the server yet.
function DeviceRoadmapCard({ roadmap, onOpen }) {
  const total = roadmap.items.length;
  const done = roadmap.items.filter((i) => i.status === 'completed').length;
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem', borderStyle: 'dashed' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <span className="badge badge-simulation">Linear Algebra</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Laptop size={12} /> Only on this device
          </span>
        </div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.25rem' }}>Your current roadmap</h3>
        <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>{total} resources • {done} completed</p>
      </div>
      <button className="btn btn-sm btn-primary" onClick={() => onOpen(roadmap)} style={{ gap: '0.35rem' }}>
        <span>Open</span>
        <ArrowRight size={14} />
      </button>
    </div>
  );
}

export default function MyRoadmapsPage({ onOpenRoadmap, setActivePage }) {
  const { user, openAuthModal } = useAuth();
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.getMyRoadmaps()
        .then((data) => {
          if (data && data.roadmaps) {
            setRoadmaps(data.roadmaps);
          }
        })
        .catch((err) => console.error('Failed to load my roadmaps:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const deviceRoadmap = loadGuestRoadmap();

  if (!user) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '5rem', maxWidth: '520px' }}>
        {deviceRoadmap && (
          <div style={{ textAlign: 'left', marginBottom: '2.5rem' }}>
            <DeviceRoadmapCard roadmap={deviceRoadmap} onOpen={onOpenRoadmap} />
          </div>
        )}
        <Bookmark size={40} style={{ color: 'var(--accent-primary)', margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.6rem', fontWeight: '700', marginBottom: '0.5rem' }}>
          Your Saved Roadmaps
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Log in to keep your roadmaps across devices.
        </p>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Log In
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--accent-primary)', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-muted)' }}>Retrieving your saved roadmaps...</p>
      </div>
    );
  }

  const handleOpen = async (rmId) => {
    try {
      const data = await api.getRoadmap(rmId);
      if (data && data.roadmap) {
        onOpenRoadmap(data.roadmap);
      }
    } catch (err) {
      console.error('Failed to load roadmap details:', err);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '820px', paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          User Profile
        </span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.02em', marginTop: '0.2rem' }}>
          Saved Mathematical Paths
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
          Review and continue your personalized study paths.
        </p>
      </div>

      {deviceRoadmap && <DeviceRoadmapCard roadmap={deviceRoadmap} onOpen={onOpenRoadmap} />}

      {roadmaps.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <Sparkles size={36} style={{ color: 'var(--text-dim)', margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            No Saved Roadmaps Yet
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Take the quick 6-question preference quiz to generate your first custom Linear Algebra roadmap.
          </p>
          <button className="btn btn-primary" onClick={() => setActivePage('quiz')}>
            Generate My First Roadmap
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {roadmaps.map((rm) => {
            const total = parseInt(rm.total_items || 0, 10);
            const completed = parseInt(rm.completed_items || 0, 10);
            const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
            const created = new Date(rm.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={rm.roadmap_id}
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1.5rem',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className="badge badge-simulation">Linear Algebra</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={12} /> {created}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                    Roadmap #{rm.roadmap_id}
                  </h3>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>
                    {total} resources • {completed} completed ({percent}%)
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  {/* Progress bar */}
                  <div style={{ width: '120px' }}>
                    <div style={{ width: '100%', height: '6px', background: '#1e293b', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
                          borderRadius: '9999px',
                        }}
                      />
                    </div>
                  </div>

                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleOpen(rm.roadmap_id)}
                    style={{ gap: '0.35rem' }}
                  >
                    <span>Resume</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

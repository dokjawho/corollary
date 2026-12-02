import React from 'react';
import { ExternalLink, CheckCircle, Circle, Clock, Award, PlayCircle, Gamepad2, FileText, Compass, BookOpen, HelpCircle } from 'lucide-react';

const TYPE_ICONS = {
  video: PlayCircle,
  lecture: BookOpen,
  simulation: Compass,
  game: Gamepad2,
  paper: FileText,
  book: BookOpen,
  article: FileText,
  problem_set: CheckCircle,
  unsolved_problem: HelpCircle,
};

const formatMinutes = (m) => {
  const n = Number(m);
  if (n >= 120) return `~${Math.round(n / 60)}h`;
  return `~${n}m`;
};

export default function ResourceCard({ item, onStatusChange }) {
  const Icon = TYPE_ICONS[item.resource_type || item.type] || BookOpen;
  const isCompleted = item.status === 'completed';

  const handleToggle = () => {
    const nextStatus = isCompleted ? 'todo' : 'completed';
    if (onStatusChange) {
      onStatusChange(item.resource_id, nextStatus);
    }
  };

  const badgeClass = `badge badge-${item.resource_type || item.type || 'video'}`;

  return (
    <div 
      className="card" 
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.25rem',
        background: 'var(--bg-card)',
        borderColor: isCompleted ? 'var(--accent-primary)' : 'var(--border)',
        opacity: isCompleted ? 0.7 : 1,
        position: 'relative'
      }}
    >
      <div>
        {/* Header: Type badge & estimated time */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span className={badgeClass}>
            <Icon size={12} />
            {(item.resource_type || item.type || 'resource').replace('_', ' ')}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            {item.minutes && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} />
                {formatMinutes(item.minutes)}
              </span>
            )}

            {item.difficulty && (
              <span title={`Difficulty ${item.difficulty} of 5`} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <Award size={12} />
                L{item.difficulty}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h4 style={{ 
          fontSize: '0.95rem', 
          fontWeight: '600', 
          lineHeight: '1.4', 
          marginBottom: '0.4rem',
          textDecoration: isCompleted ? 'line-through' : 'none',
          color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)'
        }}>
          {item.resource_title || item.title}
        </h4>

        {/* Source name */}
        {item.source_name && (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>{item.source_name}</span>
          </p>
        )}

        {/* Description */}
        {item.description && (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '1rem' }}>
            {item.description}
          </p>
        )}
      </div>

      {/* Footer Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
        {/* Toggle Status */}
        <button
          onClick={handleToggle}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'transparent',
            color: isCompleted ? 'var(--accent-primary)' : 'var(--text-muted)',
            fontSize: '0.825rem',
            fontWeight: '500'
          }}
        >
          {isCompleted ? <CheckCircle size={16} /> : <Circle size={16} />}
          <span>{isCompleted ? 'done' : 'mark done'}</span>
        </button>

        {/* Open Resource Link */}
        <a
          href={item.resource_url || item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-outline"
          style={{ padding: '0.35rem 0.75rem', gap: '0.35rem' }}
        >
          <span>open</span>
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}

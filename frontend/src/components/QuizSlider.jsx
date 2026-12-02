import React from 'react';

export default function QuizSlider({ question, value, onChange }) {
  // Compute contextual feedback based on slider position
  const getFeedbackLabel = (val) => {
    if (val <= 2) return question.low_label;
    if (val >= 9) return question.high_label;
    if (val >= 4 && val <= 7) return 'Somewhere in the middle';
    if (val === 3) return `Leans toward: ${question.low_label}`;
    return `Leans toward: ${question.high_label}`;
  };

  return (
    <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg-card)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <div>
          <span style={{
            fontSize: '0.72rem',
            color: 'var(--accent-primary)',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontFamily: 'var(--font-mono)'
          }}>
            Q{question.sort_order}
          </span>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', marginTop: '0.2rem' }}>
            {question.question_text}
          </h3>
        </div>

        {/* Current score badge */}
        <div style={{
          background: 'transparent',
          border: '1px solid var(--border-light)',
          color: 'var(--accent-primary)',
          borderRadius: '4px',
          padding: '0.25rem 0.65rem',
          fontSize: '0.875rem',
          fontWeight: '600',
          minWidth: '45px',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)'
        }}>
          {value}/10
        </div>
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
        {question.description}
      </p>

      {/* Slider input */}
      <div style={{ padding: '0 0.5rem', marginBottom: '0.75rem' }}>
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          className="quiz-slider"
        />
      </div>

      {/* Slider endpoints */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.75rem',
        color: 'var(--text-dim)',
        marginBottom: '0.75rem'
      }}>
        <span>{question.low_label}</span>
        <span>{question.high_label}</span>
      </div>

      <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        {getFeedbackLabel(value)}
      </div>
    </div>
  );
}

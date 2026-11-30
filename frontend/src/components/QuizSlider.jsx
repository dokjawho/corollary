import React from 'react';

const NERDY_MATH_CUES = {
  1: {
    low: 'Geometric Parallelograms • Basis Arrows • 3D Coordinate Morphing',
    mid: 'Coordinate Frames • Visual Transformations • Matrix Equations',
    high: 'Vector Space Axioms over Fields F • Rigorous Epsilons • Coordinate-Free Proofs'
  },
  2: {
    low: 'NumPy Vectorized Ops • Matrix Factorization • Computational Algorithms',
    mid: 'Practical Geometry paired with Theoretical Foundations',
    high: 'Abstract Dual Spaces V* • Quotient Spaces • Tensor Product Proofs'
  },
  3: {
    low: 'Mechanics & Algebraic Matrix Operations',
    mid: 'Directional Derivatives & Linear Approximations',
    high: 'Jacobian Approximations J_f(x⃗) • Continuous Vector Fields • Hessian Matrices'
  },
  4: {
    low: 'Deterministic Vector Geometry & Pure Structures',
    mid: 'Variance Scaling & Projection Lines',
    high: 'Covariance Ellipsoids Σ = 1/N XᵀX • PCA Eigenvectors • High-Dimensional ML'
  },
  5: {
    low: 'Textual Papers & Rigorous Formal Lecture Treatises',
    mid: 'Balanced Visual Proofs with Occasional Sandbox Toys',
    high: 'Interactive WebGL 3D Sandboxes • Vector Games • Real-time Grid Sliders'
  },
  6: {
    low: 'Pure Mechanics & Computational Mastery',
    mid: 'Key Historical Context & Landmark Discoveries',
    high: 'Galactic Algorithms • Strassen Complexity • Spectral Graph Open Conjectures'
  }
};

export default function QuizSlider({ question, value, onChange }) {
  // Compute contextual feedback based on slider position
  const getFeedbackLabel = (val) => {
    if (val <= 2) return question.low_label;
    if (val >= 9) return question.high_label;
    if (val >= 4 && val <= 7) return 'Balanced mix of both approaches';
    if (val === 3) return `Leans toward: ${question.low_label}`;
    return `Leans toward: ${question.high_label}`;
  };

  const qId = question.question_id;
  const cueSet = NERDY_MATH_CUES[qId] || { low: '', mid: '', high: '' };
  const currentCue = value <= 3 ? cueSet.low : (value >= 8 ? cueSet.high : cueSet.mid);

  return (
    <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg-card)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <div>
          <span style={{
            fontSize: '0.72rem',
            color: 'var(--accent-primary)',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontFamily: 'var(--font-mono)'
          }}>
            Knob #{question.sort_order}
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginTop: '0.2rem', letterSpacing: '-0.01em' }}>
            {question.question_text}
          </h3>
        </div>

        {/* Current score badge */}
        <div style={{
          background: 'rgba(99, 102, 241, 0.15)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          color: '#818cf8',
          borderRadius: '8px',
          padding: '0.25rem 0.65rem',
          fontSize: '0.875rem',
          fontWeight: '800',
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
        <span>◀ {question.low_label}</span>
        <span>{question.high_label} ▶</span>
      </div>

      {/* Dynamic current state summary with math cue */}
      <div style={{
        background: 'var(--bg-primary)',
        borderRadius: '8px',
        padding: '0.55rem 0.85rem',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
        borderLeft: '3px solid var(--accent-primary)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        <div>
          <strong style={{ color: 'var(--text-main)' }}>Calibration: </strong>
          <span>{getFeedbackLabel(value)}</span>
        </div>
        {currentCue && (
          <div style={{
            fontSize: '0.72rem',
            color: 'var(--accent-cyan)',
            fontFamily: 'var(--font-mono)',
            background: 'rgba(6, 182, 212, 0.08)',
            padding: '0.15rem 0.45rem',
            borderRadius: '4px'
          }}>
            {currentCue}
          </div>
        )}
      </div>
    </div>
  );
}

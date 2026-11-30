import React, { useState, useEffect } from 'react';
import { api } from '../api';
import QuizSlider from '../components/QuizSlider';
import { saveGuestRoadmap } from '../storage';
import { Sparkles, ArrowRight, Loader2, RefreshCw, Compass, Binary, Layers, Sliders, CheckCircle } from 'lucide-react';

export default function QuizPage({ onRoadmapGenerated }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({
    1: 5,
    2: 5,
    3: 5,
    4: 5,
    5: 5,
    6: 5,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getQuizQuestions()
      .then((data) => {
        if (data && data.questions) {
          setQuestions(data.questions);
          const initial = {};
          data.questions.forEach((q) => {
            initial[q.question_id] = 5;
          });
          setAnswers(initial);
        }
      })
      .catch((err) => {
        console.error('Quiz questions load error:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSliderChange = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Compute dynamic mathematical persona based on slider weights
  const getLearnerArchetype = () => {
    const q1 = answers[1] || 5; // visual vs symbolic
    const q2 = answers[2] || 5; // code vs pure math
    const q3 = answers[3] || 5; // calculus
    const q4 = answers[4] || 5; // stats/ML
    const q5 = answers[5] || 5; // interactive
    const q6 = answers[6] || 5; // history/conjectures

    if (q4 >= 7 && q2 <= 4) {
      return {
        name: 'The Machine Learning & Data Geometer',
        tagline: 'Focused on covariance ellipsoids, PCA eigenvectors, and high-dimensional projections.',
        formula: 'Σ = 1/N Xᵀ X  •  max wᵀ Σ w',
        color: '#06b6d4'
      };
    }
    if (q1 <= 4 && q5 >= 7) {
      return {
        name: 'The Geometric Sandbox Intuitionist',
        tagline: 'Thrives on 3D grid morphing, coordinate distortions, and interactive simulations.',
        formula: 'T: ℝ² → ℝ²  •  x\' = Ax',
        color: '#6366f1'
      };
    }
    if (q3 >= 7 && q1 <= 5) {
      return {
        name: 'The Continuous Dynamical Systems Explorer',
        tagline: 'Loves how linear algebra approximates vector fields and multivariable surfaces.',
        formula: 'J_f(x⃗)  •  ∇f(x⃗)  •  dx/dt = Ax',
        color: '#10b981'
      };
    }
    if (q1 >= 7 && q2 >= 7) {
      return {
        name: 'The Pure Axiomatic Structuralist',
        tagline: 'Desires rigorous definitions, kernel proofs, and coordinate-free abstract spaces.',
        formula: 'dim(V) = dim(ker T) + dim(im T)',
        color: '#a855f7'
      };
    }
    if (q6 >= 7) {
      return {
        name: 'The Mathematical Historian & Open Conjecturist',
        tagline: 'Fascinated by the eccentric minds, Strassen\'s breakthrough, and galactic algorithms.',
        formula: 'ω ≈ 2.37...  •  Kadison-Singer',
        color: '#f59e0b'
      };
    }

    return {
      name: 'The Holistic Mathematical Polymath',
      tagline: 'Balanced curiosity seeking both geometric clarity and algebraic power.',
      formula: 'A v⃗ = λ v⃗  •  det(A) ≠ 0',
      color: '#818cf8'
    };
  };

  const archetype = getLearnerArchetype();

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await api.generateRoadmap(answers);
      if (res && res.success) {
        const roadmap = {
          roadmap_id: res.roadmap_id,
          items: res.items,
          is_guest: res.is_guest,
          personalized: res.personalized,
          answers: res.answers,
        };
        // Guests: the roadmap is kept in this browser only. Logged-in users: the server already saved it.
        if (res.is_guest) saveGuestRoadmap(roadmap);
        if (onRoadmapGenerated) onRoadmapGenerated(roadmap);
      } else {
        setError(res?.error || 'Failed to generate roadmap.');
      }
    } catch (err) {
      console.error('Generation request failed:', err);
      setError('An error occurred while connecting to the recommendation service.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--accent-primary)', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-muted)' }}>Calibrating curriculum preference parameters...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '860px', paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          padding: '0.3rem 0.85rem',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          color: '#818cf8',
          marginBottom: '1rem',
          fontFamily: 'var(--font-mono)'
        }}>
          <Sliders size={13} />
          <span>6 sliders, about a minute</span>
        </div>

        <h1 style={{ fontSize: '2.4rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
          Tune Your Linear Algebra Path
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '620px', margin: '0 auto', lineHeight: '1.6' }}>
          Adjust the 6 knobs to reflect how your brain absorbs mathematical concepts.
          Our recommender selects the optimal mix of simulations, papers, games, and lectures for you.
        </p>
      </div>

      {/* Live Archetype Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(21, 31, 50, 0.6) 100%)',
        border: `1px solid ${archetype.color}40`,
        borderRadius: '14px',
        padding: '1.25rem 1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        boxShadow: `0 8px 30px ${archetype.color}15`
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: '700',
              color: archetype.color,
              fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase'
            }}>
              Live Detected Archetype
            </span>
            <span style={{
              fontSize: '0.68rem',
              background: 'rgba(255,255,255,0.06)',
              padding: '0.1rem 0.4rem',
              borderRadius: '4px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-dim)'
            }}>
              {archetype.formula}
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
            {archetype.name}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.2rem' }}>
            {archetype.tagline}
          </p>
        </div>

      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem',
          color: '#f87171',
          fontSize: '0.9rem'
        }}>
          {error}
        </div>
      )}

      {/* Sliders Form */}
      <form onSubmit={handleGenerate}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {questions.map((q) => (
            <QuizSlider
              key={q.question_id}
              question={q}
              value={answers[q.question_id] || 5}
              onChange={(val) => handleSliderChange(q.question_id, val)}
            />
          ))}
        </div>

        {/* Submit Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-surface)',
          padding: '1.5rem 2rem',
          borderRadius: '16px',
          border: '1px solid var(--border)',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.2rem' }}>
              Ready to construct your roadmap?
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              The engine will traverse all 10 milestones and rank resources matching your weights.
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ padding: '0.85rem 1.85rem', fontSize: '1rem', gap: '0.5rem', minWidth: '220px' }}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Generating Roadmap...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Generate Roadmap</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../api';
import QuizSlider from '../components/QuizSlider';
import { saveGuestRoadmap } from '../storage';
import { Loader2 } from 'lucide-react';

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
        <p style={{ color: 'var(--text-muted)' }}>loading questions...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '760px', paddingTop: '3rem', paddingBottom: '5rem' }}>
      
      <p className="mono" style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
        $ corollary quiz
      </p>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
        How do you like to learn?
      </h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '620px', marginBottom: '2rem' }}>
        Six sliders, about a minute. Your answers decide which resources get picked for each topic.
      </p>

      {error && (
        <div style={{
          background: 'transparent',
          border: '1px solid var(--accent-rose)',
          borderRadius: '4px',
          padding: '1rem',
          marginBottom: '1.5rem',
          color: 'var(--accent-rose)',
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

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            You can retake it any time.
          </p>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ minWidth: '200px' }}>
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>generating...</span>
              </>
            ) : (
              <span>generate roadmap</span>
            )}
          </button>
        </div>
      </form>

    </div>
  );
}

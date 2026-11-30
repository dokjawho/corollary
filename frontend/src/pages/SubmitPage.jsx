import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { PlusCircle, Link, BookOpen, Clock, Award, ShieldCheck, AlertCircle, Loader2, LogIn, CheckCircle, ExternalLink, Sparkles } from 'lucide-react';

export default function SubmitPage() {
  const { user, openAuthModal } = useAuth();

  const [subtopics, setSubtopics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState('video');
  const [subtopicId, setSubtopicId] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [minutes, setMinutes] = useState(15);
  const [difficulty, setDifficulty] = useState(2);
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Load subtopics for dropdown and recent submissions
  useEffect(() => {
    api.getCurriculum(1)
      .then((data) => {
        if (data && data.chapters) {
          const allSubs = [];
          data.chapters.forEach((ch) => {
            if (ch.subtopics) {
              ch.subtopics.forEach((sub) => {
                allSubs.push({
                  ...sub,
                  chapter_name: ch.name,
                });
              });
            }
          });
          setSubtopics(allSubs);
          if (allSubs.length > 0) setSubtopicId(allSubs[0].subtopic_id);
        }
      })
      .catch((err) => console.error('Failed to load subtopics:', err))
      .finally(() => setLoadingCurriculum(false));

    loadSubmissions();
  }, []);

  const loadSubmissions = () => {
    api.getSubmissions()
      .then((data) => {
        if (data && data.submissions) {
          setSubmissions(data.submissions);
        }
      })
      .catch((err) => console.error('Failed to load submissions:', err));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }

    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const payload = {
        title: title.trim(),
        url: url.trim(),
        type,
        subtopic_id: subtopicId ? parseInt(subtopicId, 10) : null,
        source_name: sourceName.trim(),
        minutes: parseInt(minutes, 10) || 15,
        difficulty: parseInt(difficulty, 10) || 2,
        note: note.trim(),
      };

      const res = await api.submitResource(payload);
      if (res && res.success) {
        setResult(res);
        setTitle('');
        setUrl('');
        setSourceName('');
        setNote('');
        loadSubmissions();
      } else {
        setError(res.error || 'Failed to submit resource.');
      }
    } catch (err) {
      console.error('Submission failed:', err);
      setError('An error occurred during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '820px', paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          padding: '0.35rem 0.85rem',
          borderRadius: '9999px',
          fontSize: '0.78rem',
          color: '#34d399',
          marginBottom: '1rem',
          fontFamily: 'var(--font-mono)'
        }}>
          <ShieldCheck size={14} />
          <span>Automated Domain & Safety Vetting Engine</span>
        </div>
        <h1 style={{ fontSize: '2.4rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
          Contribute a Mathematical Resource
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', maxWidth: '620px', margin: '0 auto' }}>
          Know an intuitive simulation, a mind-bending interactive game, or a seminal paper?
          Submit it here. Each submission is checked by our verification engine before being linked to the curriculum.
        </p>
      </div>

      {/* Guest Warning Card */}
      {!user && (
        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)',
          borderColor: 'rgba(99, 102, 241, 0.35)',
          padding: '1.75rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.4rem' }}>
            Account Required for Contributions
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 1.25rem', lineHeight: '1.6' }}>
            To protect quality and credit contributors properly, you must be signed in with your secure account.
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => openAuthModal('login')}
            style={{ gap: '0.4rem' }}
          >
            <LogIn size={15} />
            <span>Log In or Create Account</span>
          </button>
        </div>
      )}

      {/* Result Alert */}
      {result && (
        <div style={{
          background: result.status === 'approved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
          border: `1px solid ${result.status === 'approved' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(245, 158, 11, 0.4)'}`,
          borderRadius: '12px',
          padding: '1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-start'
        }}>
          <CheckCircle size={22} style={{ color: result.status === 'approved' ? '#34d399' : '#fbbf24', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', color: result.status === 'approved' ? '#34d399' : '#fbbf24', marginBottom: '0.25rem' }}>
              {result.status === 'approved' ? 'Resource Approved & Published!' : result.status === 'rejected' ? 'Resource Not Accepted' : 'Resource Queued for Review'}
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', margin: 0 }}>
              {result.message}
            </p>
            {result.reason && (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.35rem', fontFamily: 'var(--font-mono)' }}>
                Vetting Log: {result.reason}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem',
          color: '#f87171',
          fontSize: '0.85rem'
        }}>
          {error}
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="card" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Title */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Resource Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Essence of Linear Algebra: Vectors, What Even Are They?"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!user || submitting}
            />
          </div>

          {/* URL */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Resource URL * (YouTube, Desmos, GeoGebra, ArXiv, MIT OCW, etc.)
            </label>
            <div style={{ position: 'relative' }}>
              <Link size={15} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                type="url"
                required
                placeholder="https://..."
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={!user || submitting}
              />
            </div>
          </div>

          {/* Type & Subtopic Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Resource Type *
              </label>
              <select
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
                disabled={!user || submitting}
              >
                <option value="video">Video (YouTube / Lecture)</option>
                <option value="simulation">Interactive Simulation</option>
                <option value="game">Mathematical Game</option>
                <option value="paper">Research / Seminal Paper</option>
                <option value="book">Book</option>
                <option value="article">Exploratory Article</option>
                <option value="lecture">Full Lecture Notes</option>
                <option value="problem_set">Intuitive Problem Set</option>
                <option value="unsolved_problem">Famous Unsolved Problem</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Target Subtopic *
              </label>
              <select
                className="form-select"
                value={subtopicId}
                onChange={(e) => setSubtopicId(e.target.value)}
                disabled={!user || submitting || loadingCurriculum}
              >
                {subtopics.map((sub) => (
                  <option key={sub.subtopic_id} value={sub.subtopic_id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Source & Estimated Minutes & Difficulty Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Author / Source Name
              </label>
              <input
                type="text"
                placeholder="e.g. 3Blue1Brown, MIT OCW"
                className="form-input"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                disabled={!user || submitting}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Minutes
              </label>
              <input
                type="number"
                min="1"
                max="600"
                className="form-input"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                disabled={!user || submitting}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Difficulty (1-5)
              </label>
              <select
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                disabled={!user || submitting}
              >
                <option value="1">1 - Intuitive</option>
                <option value="2">2 - Accessible</option>
                <option value="3">3 - Standard</option>
                <option value="4">4 - Challenging</option>
                <option value="5">5 - Advanced</option>
              </select>
            </div>
          </div>

          {/* Submitter Note */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Why is this resource extraordinary? (Note for learners)
            </label>
            <textarea
              rows="3"
              placeholder="Explain how this resource presents the idea with clarity or geometric insight..."
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={!user || submitting}
            />
          </div>

          {/* Submit Button */}
          <div style={{ marginTop: '0.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
              disabled={!user || submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Running Quality & Safety Vetting...</span>
                </>
              ) : (
                <>
                  <PlusCircle size={16} />
                  <span>Submit Resource to Community</span>
                </>
              )}
            </button>
          </div>

        </div>
      </form>

      {/* Community Submissions Feed */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', letterSpacing: '-0.02em', margin: 0 }}>
              Recent Community Contributions
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Live verification status of resources submitted by the community.
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
            {submissions.length} Total Submissions
          </span>
        </div>

        {submissions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-dim)' }}>
            No community submissions yet. Be the first to contribute a great math resource!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {submissions.map((sub) => (
              <div 
                key={sub.submission_id}
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem 1.25rem',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span className={`badge badge-${sub.type}`}>
                      {sub.type}
                    </span>
                    <span style={{
                      fontSize: '0.68rem',
                      fontFamily: 'var(--font-mono)',
                      padding: '0.1rem 0.45rem',
                      borderRadius: '9999px',
                      background: sub.status === 'approved' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: sub.status === 'approved' ? '#34d399' : '#fbbf24',
                      border: `1px solid ${sub.status === 'approved' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                    }}>
                      {sub.status.toUpperCase()}
                    </span>
                    {sub.subtopic_name && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        • {sub.subtopic_name}
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: '600', margin: 0, color: 'var(--text-main)' }}>
                    {sub.title}
                  </h4>
                  {sub.llm_reason && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0, marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                      {sub.llm_reason}
                    </p>
                  )}
                </div>

                <a
                  href={sub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-outline"
                  style={{ gap: '0.35rem' }}
                >
                  <span>Inspect Link</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

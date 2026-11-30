import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, ArrowRight, ShieldCheck, Binary, KeyRound } from 'lucide-react';

export default function AuthModal() {
  const { isAuthModalOpen, authModalMode, setAuthModalMode, closeAuthModal, login, register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
    const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (authModalMode === 'login') {
        const res = await login(email, password);
        if (!res.success) setError(res.error);
      } else {
        const res = await register(name, email, password);
        if (!res.success) setError(res.error);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={closeAuthModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        {/* Close Button */}
        <button 
          onClick={closeAuthModal}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'transparent', color: 'var(--text-muted)' }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.5rem',
            color: '#fff',
            marginBottom: '0.75rem',
            boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)'
          }}>
            ∴
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
            {authModalMode === 'login' ? 'Authenticate' : 'Initialize Account'}
          </h2>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            {authModalMode === 'login' 
              ? 'Access your personal roadmap, progress tracking, and contributions' 
              : 'Create a profile to save custom linear algebra paths and submit resources'}
          </p>

          {/* Nerdy Security Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: '9999px',
            padding: '0.2rem 0.65rem',
            fontSize: '0.7rem',
            color: '#34d399',
            fontFamily: 'var(--font-mono)',
            marginTop: '0.75rem'
          }}>
            <ShieldCheck size={12} />
            <span>Passwords are salted and hashed on the server. Never stored.</span>
          </div>
        </div>

        {/* Tab Toggle */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-primary)',
          padding: '0.25rem',
          borderRadius: '10px',
          marginBottom: '1.25rem',
          border: '1px solid var(--border)'
        }}>
          <button
            type="button"
            onClick={() => { setAuthModalMode('login'); setError(''); }}
            style={{
              flex: 1,
              padding: '0.45rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: '600',
              background: authModalMode === 'login' ? 'var(--bg-card)' : 'transparent',
              color: authModalMode === 'login' ? 'var(--text-main)' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setAuthModalMode('register'); setError(''); }}
            style={{
              flex: 1,
              padding: '0.45rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: '600',
              background: authModalMode === 'register' ? 'var(--bg-card)' : 'transparent',
              color: authModalMode === 'register' ? 'var(--text-main)' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Error Notice */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: '#f87171',
            fontSize: '0.825rem'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {authModalMode === 'register' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                Your Name / Handle
              </label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="text"
                  required
                  placeholder="e.g. Ada Lovelace"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                type="email"
                required
                placeholder="name@domain.com"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                type="password"
                required
                placeholder="At least 8 characters"
                minLength={8}
                autoComplete={authModalMode === 'login' ? 'current-password' : 'new-password'}
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.8rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : (authModalMode === 'login' ? 'Sign In' : 'Create Account')}
            <ArrowRight size={16} />
          </button>
        </form>

      </div>
    </div>
  );
}

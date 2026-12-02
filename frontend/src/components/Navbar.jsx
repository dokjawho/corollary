import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, setActivePage }) {
  const { user, logout, openAuthModal } = useAuth();

  const link = (id, label) => (
    <button
      key={id}
      onClick={() => setActivePage(id)}
      style={{
        background: 'transparent',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        padding: '0.3rem 0.1rem',
        color: activePage === id ? 'var(--accent-primary)' : 'var(--text-muted)',
        borderBottom: activePage === id ? '1px solid var(--accent-primary)' : '1px solid transparent',
      }}
    >
      {label}
    </button>
  );

  return (
    <nav className="glass-nav">
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '56px', gap: '1rem', flexWrap: 'wrap' }}>
        <div onClick={() => setActivePage('home')} style={{ cursor: 'pointer', fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '1rem' }}>
          <span style={{ color: 'var(--accent-primary)' }}>∴</span> corollary
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {link('home', 'home')}
          {link('quiz', 'quiz')}
          {link('my-roadmaps', 'my paths')}
          {link('submit', 'submit')}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {user ? (
            <>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.name}</span>
              <button className="btn btn-sm btn-outline" onClick={logout}>log out</button>
            </>
          ) : (
            <>
              <button className="btn btn-sm btn-outline" onClick={() => openAuthModal('login')}>log in</button>
              <button className="btn btn-sm btn-primary" onClick={() => openAuthModal('register')}>sign up</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

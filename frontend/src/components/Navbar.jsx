import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Compass, Sparkles, PlusCircle, Bookmark, LogIn, LogOut, User, Grid3X3 } from 'lucide-react';

export default function Navbar({ activePage, setActivePage, onOpenPlayground }) {
  const { user, logout, openAuthModal } = useAuth();

  return (
    <nav className="glass-nav">
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
        
        {/* Brand */}
        <div 
          onClick={() => setActivePage('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.35rem',
            color: '#fff',
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)'
          }}>
            ∴
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Corollary</span>
              <span style={{
                fontSize: '0.68rem',
                background: 'rgba(99, 102, 241, 0.15)',
                color: '#818cf8',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                padding: '0.1rem 0.45rem',
                borderRadius: '9999px',
                fontWeight: '700',
                fontFamily: 'var(--font-mono)'
              }}>
                det(A) ≠ 0
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-dim)', margin: 0 }}>The Non-Textbook Math Path</p>
          </div>
        </div>

        {/* Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button 
            className={`btn btn-sm ${activePage === 'home' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActivePage('home')}
            style={{ border: activePage === 'home' ? '1px solid var(--accent-primary)' : 'none' }}
          >
            <Compass size={14} />
            Explore
          </button>

          <button 
            className={`btn btn-sm ${activePage === 'quiz' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActivePage('quiz')}
          >
            <Sparkles size={14} />
            Generate Roadmap
          </button>

          <button 
            className="btn btn-sm btn-outline"
            onClick={onOpenPlayground}
            style={{ borderColor: 'rgba(6, 182, 212, 0.3)', color: 'var(--accent-cyan)' }}
            title="Open Interactive 2D Matrix Grid Morphing Sandbox"
          >
            <Grid3X3 size={14} />
            Matrix Lab
          </button>

          <button 
            className={`btn btn-sm ${activePage === 'submit' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActivePage('submit')}
          >
            <PlusCircle size={14} />
            Submit
          </button>

          <button 
            className={`btn btn-sm ${activePage === 'my-roadmaps' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActivePage('my-roadmaps')}
          >
            <Bookmark size={14} />
            My Paths
          </button>
        </div>

        {/* User Auth Corner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.85rem',
                color: 'var(--text-main)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border)',
                padding: '0.35rem 0.65rem',
                borderRadius: '8px'
              }}>
                <User size={14} style={{ color: 'var(--accent-cyan)' }} />
                <span>{user.name}</span>
              </div>
              <button 
                className="btn btn-sm btn-outline"
                onClick={logout}
                title="Log out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button 
                className="btn btn-sm btn-outline"
                onClick={() => openAuthModal('login')}
              >
                <LogIn size={13} />
                Log In
              </button>
              <button 
                className="btn btn-sm btn-primary"
                onClick={() => openAuthModal('register')}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}

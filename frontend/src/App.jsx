import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import RoadmapPage from './pages/RoadmapPage';
import SubmitPage from './pages/SubmitPage';
import MyRoadmapsPage from './pages/MyRoadmapsPage';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [currentRoadmap, setCurrentRoadmap] = useState(null);

  const handleRoadmapGenerated = (roadmapData) => {
    setCurrentRoadmap(roadmapData);
    setActivePage('roadmap');
  };

  const handleOpenSavedRoadmap = (roadmapData) => {
    setCurrentRoadmap(roadmapData);
    setActivePage('roadmap');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage}
      />

      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage setActivePage={setActivePage} />
        )}

        {activePage === 'quiz' && (
          <QuizPage 
            onRoadmapGenerated={handleRoadmapGenerated} 
          />
        )}

        {activePage === 'roadmap' && (
          <RoadmapPage 
            roadmap={currentRoadmap}
            onBackToQuiz={() => setActivePage('quiz')}
            onNavigateToSubmit={() => setActivePage('submit')}
          />
        )}

        {activePage === 'submit' && (
          <SubmitPage />
        )}

        {activePage === 'my-roadmaps' && (
          <MyRoadmapsPage 
            onOpenRoadmap={handleOpenSavedRoadmap}
            setActivePage={setActivePage}
          />
        )}
      </main>

      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '1.5rem 0',
        marginTop: 'auto',
        textAlign: 'center'
      }}>
        <div className="container">
          <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-dim)', margin: 0 }}>
            corollary · built by the community · open source (MIT)
          </p>
        </div>
      </footer>

      {/* Auth Modal for Login & Sign Up */}
      <AuthModal />
    </div>
  );
}

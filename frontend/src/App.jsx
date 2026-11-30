import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import MatrixPlayground from './components/MatrixPlayground';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import RoadmapPage from './pages/RoadmapPage';
import SubmitPage from './pages/SubmitPage';
import MyRoadmapsPage from './pages/MyRoadmapsPage';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [currentRoadmap, setCurrentRoadmap] = useState(null);
  const [isPlaygroundModalOpen, setIsPlaygroundModalOpen] = useState(false);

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
        onOpenPlayground={() => setIsPlaygroundModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage 
            setActivePage={setActivePage}
            onOpenPlayground={() => setIsPlaygroundModalOpen(true)}
          />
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
        padding: '2.5rem 0',
        marginTop: 'auto',
        background: 'rgba(9, 13, 22, 0.98)',
        textAlign: 'center'
      }}>
        <div className="container">
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
            ∴ <strong>Corollary</strong> · Non-textbook mathematical roadmaps, built by the community. Open source (MIT).
          </p>
        </div>
      </footer>

      {/* Auth Modal for Login & Sign Up */}
      <AuthModal />

      {/* Matrix Playground Modal */}
      {isPlaygroundModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPlaygroundModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '920px' }}>
            <MatrixPlayground 
              isModal={true}
              onClose={() => setIsPlaygroundModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

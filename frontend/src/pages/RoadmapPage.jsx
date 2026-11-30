import React, { useState, useEffect } from 'react';
import { api } from '../api';
import ResourceCard from '../components/ResourceCard';
import SaveBanner from '../components/SaveBanner';
import { saveGuestRoadmap } from '../storage';
import { CheckCircle2, BookOpen, Layers, Award, Sparkles, Filter, PlusCircle, ArrowLeft, Download, ExternalLink, Compass } from 'lucide-react';

export default function RoadmapPage({ roadmap, onBackToQuiz, onNavigateToSubmit }) {
  const [items, setItems] = useState(roadmap?.items || []);
  const [curriculum, setCurriculum] = useState([]);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('all');
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);
  const [roadmapId, setRoadmapId] = useState(roadmap?.roadmap_id || null);
  const [syncError, setSyncError] = useState('');

  // Load full curriculum structure
  useEffect(() => {
    api.getCurriculum(1)
      .then((data) => {
        if (data && data.chapters) {
          setCurriculum(data.chapters);
        }
      })
      .catch((err) => console.error('Failed to load curriculum:', err))
      .finally(() => setLoadingCurriculum(false));
  }, []);

  // Update item status. Saved roadmaps sync to the server; guest roadmaps are kept in this browser.
  const handleStatusChange = async (resourceId, nextStatus) => {
    const previous = items;
    const next = items.map((item) => (item.resource_id === resourceId ? { ...item, status: nextStatus } : item));
    setItems(next);
    setSyncError('');

    if (!roadmapId) {
      saveGuestRoadmap({ answers: roadmap?.answers, items: next });
      return;
    }
    try {
      const res = await api.updateItemStatus(roadmapId, resourceId, nextStatus);
      if (res.error) throw new Error(res.error);
    } catch (err) {
      setItems(previous);
      setSyncError('Could not save that change. Check your connection and try again.');
    }
  };

  // Progress metrics
  const totalItems = items.length;
  const completedItems = items.filter((i) => i.status === 'completed').length;
  const percentComplete = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Filter items
  const filteredItems = selectedTypeFilter === 'all'
    ? items
    : items.filter((i) => (i.resource_type || i.type) === selectedTypeFilter);

  // Group items by chapter
  const itemsByChapter = {};
  filteredItems.forEach((item) => {
    const chId = item.chapter_id || 1;
    if (!itemsByChapter[chId]) itemsByChapter[chId] = [];
    itemsByChapter[chId].push(item);
  });

  // Export Roadmap as Markdown
  const handleExportMarkdown = () => {
    let md = `# Corollary Personalized Linear Algebra Roadmap\n`;
    md += `> Generated on ${new Date().toLocaleDateString()} • ${completedItems}/${totalItems} Completed (${percentComplete}%)\n\n`;

    curriculum.forEach((ch, idx) => {
      const chItems = items.filter((i) => i.chapter_id === ch.chapter_id);
      md += `## Chapter ${idx + 1}: ${ch.name}\n\n`;
      chItems.forEach((item) => {
        const check = item.status === 'completed' ? '[x]' : '[ ]';
        md += `- ${check} **${item.resource_title || item.title}** (${item.resource_type || item.type}, ~${item.minutes || 15}m)\n`;
        md += `  URL: ${item.resource_url || item.url}\n`;
        if (item.source_name) md += `  Source: ${item.source_name}\n`;
        if (item.description) md += `  Note: ${item.description}\n`;
      });
      md += `\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corollary_linear_algebra_roadmap.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '5rem', maxWidth: '520px' }}>
        <Compass size={40} style={{ color: 'var(--accent-primary)', margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.6rem', fontWeight: '700', marginBottom: '0.5rem' }}>No roadmap yet</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Answer the 6 quick sliders and we will build your path.</p>
        <button className="btn btn-primary" onClick={onBackToQuiz}>Take the quiz</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '5rem' }}>
      
      {/* Top Navigation Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button
          onClick={onBackToQuiz}
          className="btn btn-sm btn-outline"
          style={{ gap: '0.4rem' }}
        >
          <ArrowLeft size={14} />
          Retune Preferences in Quiz
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleExportMarkdown}
            className="btn btn-sm btn-outline"
            style={{ gap: '0.4rem' }}
            title="Download Study Plan as Markdown"
          >
            <Download size={14} />
            <span>Export Markdown</span>
          </button>
        </div>
      </div>

      {/* Save Banner for Guests */}
      <SaveBanner
        roadmapId={roadmapId}
        answers={roadmap?.answers}
        items={items}
        onSaved={(id) => setRoadmapId(id)}
      />

      {roadmap?.personalized === false && (
        <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.35)', borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#fbbf24' }}>
          The recommendation engine was offline, so this is the default order, not tuned to your answers. Retake the quiz to try again.
        </div>
      )}
      {syncError && (
        <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#f87171' }}>
          {syncError}
        </div>
      )}

      {/* Roadmap Header & Progress Card */}
      <div className="card" style={{
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.6) 100%)',
        borderColor: 'var(--border-light)',
        padding: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-simulation">Linear Algebra</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                Prerequisite order
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              Your Tailored Mathematical Pathway
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '680px', lineHeight: '1.6' }}>
              Structured sequentially from geometric foundations to singular value decomposition and open conjectures.
              Master each milestone to unlock the next level of mathematical intuition.
            </p>
          </div>

          {/* Progress Box */}
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1.25rem 1.5rem',
            minWidth: '220px',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
              Mastery Progress
            </span>
            <div style={{ fontSize: '2.4rem', fontWeight: '800', color: percentComplete === 100 ? 'var(--accent-emerald)' : 'var(--accent-cyan)', margin: '0.2rem 0' }}>
              {percentComplete}%
            </div>
            <div style={{ width: '100%', height: '6px', background: '#1e293b', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div 
                style={{ 
                  width: `${percentComplete}%`, 
                  height: '100%', 
                  background: 'linear-gradient(90deg, #6366f1, #06b6d4)', 
                  borderRadius: '9999px',
                  transition: 'width 0.3s ease'
                }} 
              />
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {completedItems} of {totalItems} items completed
            </span>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginRight: '0.5rem' }}>
            <Filter size={13} /> Filter:
          </span>

          {[
            { id: 'all', label: 'All Media' },
            { id: 'simulation', label: '🕹️ Interactive Sims' },
            { id: 'video', label: '🎬 Videos' },
            { id: 'lecture', label: '🎓 Lectures' },
            { id: 'article', label: '📄 Articles' },
            { id: 'paper', label: '📑 Seminal Papers' },
            { id: 'book', label: '📚 Books' },
            { id: 'game', label: '🧩 Games' },
            { id: 'unsolved_problem', label: '🌌 Open Problems' },
          ].map((typeTab) => (
            <button
              key={typeTab.id}
              onClick={() => setSelectedTypeFilter(typeTab.id)}
              style={{
                fontSize: '0.75rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontWeight: '600',
                background: selectedTypeFilter === typeTab.id ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.05)',
                color: selectedTypeFilter === typeTab.id ? '#fff' : 'var(--text-muted)',
                border: '1px solid',
                borderColor: selectedTypeFilter === typeTab.id ? 'var(--accent-primary)' : 'transparent',
                transition: 'all 0.2s'
              }}
            >
              {typeTab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chapters & Milestones List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {curriculum.map((chapter, chIdx) => {
          const chResources = itemsByChapter[chapter.chapter_id] || [];

          return (
            <div 
              key={chapter.chapter_id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '1.75rem',
                position: 'relative'
              }}
            >
              {/* Chapter Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'rgba(99, 102, 241, 0.15)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    fontSize: '1rem',
                    color: 'var(--accent-cyan)',
                    flexShrink: 0,
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {chIdx + 1}
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
                      Milestone {chIdx + 1} of {curriculum.length}
                    </span>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: '800', marginTop: '0.15rem' }}>
                      {chapter.name}
                    </h3>
                  </div>
                </div>

                <span style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-dim)',
                  background: 'var(--bg-primary)',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {chResources.length} curated resource{chResources.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Subtopics Checklist in this Chapter */}
              {chapter.subtopics && chapter.subtopics.length > 0 && (
                <div style={{
                  background: 'var(--bg-primary)',
                  borderRadius: '10px',
                  padding: '0.85rem 1.25rem',
                  marginBottom: '1.5rem',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    Pedagogical Subtopics:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {chapter.subtopics.map((sub) => (
                      <span
                        key={sub.subtopic_id}
                        title={sub.description}
                        style={{
                          fontSize: '0.78rem',
                          background: 'rgba(255, 255, 255, 0.04)',
                          color: 'var(--text-muted)',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid var(--border)'
                        }}
                      >
                        • {sub.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Resources under this Chapter */}
              {chResources.length > 0 ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem'
                }}>
                  {chResources.map((item) => (
                    <ResourceCard
                      key={item.resource_id}
                      item={item}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              ) : (
                <div style={{
                  border: '1px dashed var(--border)',
                  borderRadius: '12px',
                  padding: '1.75rem',
                  textAlign: 'center',
                  background: 'rgba(15, 23, 42, 0.4)'
                }}>
                  <BookOpen size={24} style={{ color: 'var(--text-dim)', margin: '0 auto 0.5rem' }} />
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>
                    No resources matching current filter for this milestone.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}

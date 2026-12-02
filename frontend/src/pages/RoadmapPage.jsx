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
        <h2 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No roadmap yet</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Answer the 6 sliders and you get a path.</p>
        <button className="btn btn-primary" onClick={onBackToQuiz}>take the quiz</button>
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
          retake quiz
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleExportMarkdown}
            className="btn btn-sm btn-outline"
            style={{ gap: '0.4rem' }}
            title="Download Study Plan as Markdown"
          >
            <Download size={14} />
            <span>export .md</span>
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
        <div style={{ background: 'transparent', border: '1px solid var(--accent-amber)', borderRadius: '4px', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--accent-amber)' }}>
          The recommendation engine was offline, so this is the default order, not tuned to your answers. Retake the quiz to try again.
        </div>
      )}
      {syncError && (
        <div style={{ background: 'transparent', border: '1px solid var(--accent-rose)', borderRadius: '4px', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--accent-rose)' }}>
          {syncError}
        </div>
      )}

      {/* Roadmap Header & Progress Card */}
      <div className="card" style={{
        marginBottom: '2rem',
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-light)',
        padding: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
              linear algebra / prerequisite order
            </p>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>
              Your roadmap
            </h1>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', maxWidth: '640px', lineHeight: '1.6' }}>
              Chapters run from foundations to SVD and beyond. Within each topic the resources are picked to match your quiz answers.
            </p>
          </div>

          {/* Progress Box */}
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            padding: '1.25rem 1.5rem',
            minWidth: '220px',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
              progress
            </span>
            <div style={{ fontSize: '2rem', fontWeight: '600', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', margin: '0.2rem 0' }}>
              {percentComplete}%
            </div>
            <div style={{ width: '100%', height: '6px', background: 'var(--border)', borderRadius: '0', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div 
                style={{ 
                  width: `${percentComplete}%`, 
                  height: '100%', 
                  background: 'var(--accent-primary)', 
                  borderRadius: '0',
                  transition: 'width 0.3s ease'
                }} 
              />
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {completedItems} of {totalItems} done
            </span>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginRight: '0.5rem' }}>
            <Filter size={13} /> filter
          </span>

          {[
            { id: 'all', label: 'all' },
            { id: 'simulation', label: 'simulations' },
            { id: 'video', label: 'videos' },
            { id: 'lecture', label: 'lectures' },
            { id: 'article', label: 'articles' },
            { id: 'paper', label: 'papers' },
            { id: 'book', label: 'books' },
            { id: 'problem_set', label: 'problem sets' },
            { id: 'game', label: 'games' },
            { id: 'unsolved_problem', label: 'open problems' },
          ].map((typeTab) => (
            <button
              key={typeTab.id}
              onClick={() => setSelectedTypeFilter(typeTab.id)}
              style={{
                fontSize: '0.75rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '4px',
                fontFamily: 'var(--font-mono)',
                background: 'transparent',
                color: selectedTypeFilter === typeTab.id ? 'var(--accent-primary)' : 'var(--text-muted)',
                border: '1px solid',
                borderColor: selectedTypeFilter === typeTab.id ? 'var(--accent-primary)' : 'var(--border)',
              }}
            >
              {typeTab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chapters & Milestones List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {curriculum.map((chapter, chIdx) => {
          const chResources = itemsByChapter[chapter.chapter_id] || [];

          return (
            <div 
              key={chapter.chapter_id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '4px',
                padding: '1.25rem',
                position: 'relative'
              }}
            >
              {/* Chapter Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>
                      {Number(chapter.sort_order) === 0 ? 'start' : `ch ${String(chIdx + 1 - curriculum.filter((c) => Number(c.sort_order) === 0).length).padStart(2, '0')}`}
                    </span>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginTop: '0.1rem' }}>
                      {chapter.name}
                    </h3>
                  </div>
                </div>

                <span style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-dim)',
                  background: 'var(--bg-primary)',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '3px',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {chResources.length} resource{chResources.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Subtopics Checklist in this Chapter */}
              {chapter.subtopics && chapter.subtopics.length > 0 && (
                <div style={{
                  background: 'var(--bg-primary)',
                  borderRadius: '4px',
                  padding: '0.85rem 1.25rem',
                  marginBottom: '1.5rem',
                  border: '1px solid var(--border)'
                }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                    topics
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {chapter.subtopics.map((sub) => (
                      <span
                        key={sub.subtopic_id}
                        title={sub.description}
                        style={{
                          fontSize: '0.78rem',
                          background: 'transparent',
                          color: 'var(--text-muted)',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '3px',
                          border: '1px solid var(--border)'
                        }}
                      >
                        {sub.name}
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
                  gap: '1rem'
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
                  borderRadius: '4px',
                  padding: '1.75rem',
                  textAlign: 'center',
                  background: 'transparent'
                }}>
                  <BookOpen size={24} style={{ color: 'var(--text-dim)', margin: '0 auto 0.5rem' }} />
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>
                    Nothing in this chapter for the current filter.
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

import React, { useEffect, useState } from 'react';
import { api } from '../api';

const STEPS = [
  ['01', 'Answer 6 sliders', 'How visual or formal you like things, hands-on or pure, and which side topics interest you.'],
  ['02', 'Get a path', 'Topics stay in prerequisite order. The sliders decide which resources are picked for each one.'],
  ['03', 'Work through it', 'Tick items off. Create an account if you want the path saved across devices.'],
];

export default function HomePage({ setActivePage }) {
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    api.getCurriculum(1)
      .then((data) => {
        const chapters = data && data.chapters ? data.chapters : [];
        const topics = chapters.reduce((n, c) => n + (c.subtopics ? c.subtopics.length : 0), 0);
        if (chapters.length) setCounts({ chapters: chapters.length, topics });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="container page-enter" style={{ maxWidth: '820px', paddingTop: '4rem', paddingBottom: '5rem' }}>
      <p className="mono" style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        $ corollary --subject linear-algebra
      </p>
      <h1 style={{ fontSize: '2.1rem', lineHeight: 1.25, marginBottom: '1rem' }}>
        A reading list for linear algebra, ordered by prerequisite.
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', maxWidth: '620px', marginBottom: '1.75rem' }}>
        Lectures, videos, simulations, books and papers, picked by a short quiz about how you like to learn.
        Community built and open source.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button className="btn btn-primary" onClick={() => setActivePage('quiz')}>take the quiz</button>
        <button className="btn btn-outline" onClick={() => setActivePage('submit')}>submit a resource</button>
      </div>

      {counts && (
        <p className="mono" style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '3.5rem' }}>
          {counts.chapters} chapters / {counts.topics} topics
        </p>
      )}

      <h2 style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem', marginTop: counts ? 0 : '3.5rem' }}>
        how it works
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '3.5rem' }}>
        {STEPS.map(([n, title, text]) => (
          <div key={n} className="card">
            <div className="mono" style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', marginBottom: '0.4rem' }}>{n}</div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>{title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>{text}</p>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
        visualizers
      </h2>
      <a href="https://www.mathsisfun.com/algebra/vectors.html" target="_blank" rel="noopener noreferrer" className="card" style={{ display: 'block' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>Math Is Fun: Vectors</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
          Plain explanations with small interactive widgets you can drag around. We will add our own visualizers here later.
        </p>
      </a>
    </div>
  );
}

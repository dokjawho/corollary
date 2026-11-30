import React from 'react';
import { Sparkles, ArrowRight, BookOpen, Layers, CheckCircle2, Lock, Share2, Compass, Play, Code, Grid3X3, Binary, Cpu } from 'lucide-react';
import MatrixPlayground from '../components/MatrixPlayground';

export default function HomePage({ setActivePage, onOpenPlayground }) {
  const milestones = [
    { num: '01', title: 'Foundations & Vector Spaces', formula: 'v⃗ ∈ ℝⁿ', desc: 'Arrows vs tuples vs axioms; geometric vector addition and dot product duality.' },
    { num: '02', title: 'Span, Basis & Independence', formula: 'span{v₁,...,vₖ}', desc: 'Mixing vectors with scalars, coordinate frames, and redundant spatial dimensions.' },
    { num: '03', title: 'Linear Transformations', formula: 'T(c v⃗ + w⃗) = cT(v⃗) + T(w⃗)', desc: 'Parallel grid lines morphing; columns of matrices as landing spots of basis vectors.' },
    { num: '04', title: 'Gaussian Elimination & Inverses', formula: 'A⁻¹ A = I', desc: 'Hyperplane intersections, row operations, pivots, and invertibility conditions.' },
    { num: '05', title: 'The 4 Fundamental Subspaces', formula: 'rank(A) + nullity(A) = n', desc: 'Column space (outputs), null space (collapsed vectors), and dimension conservation.' },
    { num: '06', title: 'Orthogonality & Least Squares', formula: 'Aᵀ A x̂ = Aᵀ b', desc: 'Subspace projections, Gram-Schmidt orthogonalization, and fitting best-fit hyperplanes.' },
    { num: '07', title: 'Determinants as Volume Scalers', formula: 'det(AB) = det(A) det(B)', desc: 'Area and volume distortion factors, orientation inversion, and zero-determinant collapse.' },
    { num: '08', title: 'Eigenvalues & Invariant Lines', formula: 'A v⃗ = λ v⃗', desc: 'Directions that resist spatial rotation; characteristic polynomials and matrix diagonalization.' },
    { num: '09', title: 'Symmetric Matrices & SVD', formula: 'A = U Σ Vᵀ', desc: 'Spectral theorem, rotation-stretch-rotation decomposition, and PCA dimensionality reduction.' },
    { num: '10', title: 'Modern Mathematical Horizons', formula: 'J_f(x⃗) & ω ≈ 2.37', desc: 'Multivariable Jacobians, covariance ellipsoids, and open conjectures in matrix multiplication.' },
  ];

  const comingSoonSubjects = [
    {
      name: 'Multivariable Calculus',
      desc: 'Gradients, Jacobians, continuous vector fields, and Stokes theorem visualized.',
      icon: '∇',
      mathTag: '∮_C F · dr = ∬_S (∇ × F) · dS'
    },
    {
      name: 'Probability & Measure',
      desc: 'Random walks, measure theory, Markov chains, and stochastic modeling.',
      icon: 'Ω',
      mathTag: '(Ω, ℱ, ℙ) • σ-algebras'
    },
    {
      name: 'Statistics & Inference',
      desc: 'Bayesian intuition, maximum likelihood, confidence geometry, and information theory.',
      icon: 'σ',
      mathTag: 'L(θ|x) & D_KL(P || Q)'
    },
    {
      name: 'Number Theory',
      desc: 'Prime distributions, modular arithmetic, elliptic curves, and modern cryptography.',
      icon: 'ℤ',
      mathTag: 'y² = x³ + ax + b (mod p)'
    },
    {
      name: 'Graph Theory & Networks',
      desc: 'Spectral graph theory, connectivity, Laplacian matrices, and coloring conjectures.',
      icon: '𝒢',
      mathTag: 'L = D - A • det(L_red)'
    }
  ];

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      
      {/* Hero Section */}
      <section style={{ textAlign: 'center', paddingTop: '4.5rem', paddingBottom: '3.5rem', maxWidth: '860px', margin: '0 auto' }}>
        
        {/* Math Tag Header */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.6rem',
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          padding: '0.35rem 0.95rem',
          borderRadius: '9999px',
          fontSize: '0.78rem',
          color: '#818cf8',
          marginBottom: '1.75rem',
          fontFamily: 'var(--font-mono)'
        }}>
          <Sparkles size={13} />
          <span>Learning Paths • Non-Textbook Math • Open Source</span>
        </div>

        <h1 style={{
          fontSize: '3.4rem',
          fontWeight: '900',
          lineHeight: '1.15',
          letterSpacing: '-0.035em',
          marginBottom: '1.25rem',
          background: 'linear-gradient(180deg, #ffffff 15%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Rediscover Mathematics Through Intuition & Geometry.
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-muted)',
          lineHeight: '1.75',
          marginBottom: '2.25rem',
          maxWidth: '740px',
          margin: '0 auto 2.25rem'
        }}>
          Traditional definition-lemma-proof textbooks killed the curiosity.
          Answer <strong>6 preference sliders</strong>, and Corollary uses an ML recommendation engine to construct
          your personalized, prerequisite-respecting roadmap through <strong>Linear Algebra</strong> using interactive
          simulations, 3D geometric sandboxes, video masterclasses, and open conjectures.
        </p>

        {/* CTA Actions */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary"
            style={{ padding: '0.85rem 1.85rem', fontSize: '1rem', boxShadow: '0 4px 20px rgba(99, 102, 241, 0.4)' }}
            onClick={() => setActivePage('quiz')}
          >
            <Sparkles size={18} />
            <span>Take Preference Quiz & Get Roadmap</span>
            <ArrowRight size={18} />
          </button>

          <button 
            className="btn btn-outline"
            style={{ padding: '0.85rem 1.6rem', fontSize: '1rem', borderColor: 'rgba(6, 182, 212, 0.3)', color: 'var(--accent-cyan)' }}
            onClick={onOpenPlayground}
          >
            <Grid3X3 size={17} />
            <span>Launch Matrix Sandbox</span>
          </button>
        </div>

        {/* Nerdy Stat Strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1rem',
          marginTop: '3.5rem',
          padding: '1.25rem 1.75rem',
          background: 'rgba(15, 23, 42, 0.6)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          textAlign: 'left'
        }}>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>10</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ordered Milestones</div>
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>28</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Subtopics Covered</div>
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>60+</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Curated Resources</div>
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>MIT</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Open Source License</div>
          </div>
        </div>

      </section>

      {/* Embedded Live Matrix Sandbox Lab */}
      <section style={{ marginBottom: '5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Interactive Demo
          </span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', letterSpacing: '-0.02em', marginTop: '0.2rem' }}>
            Linear Transformations: Seeing Space Morph
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto' }}>
            The heart of linear algebra is watching the coordinate grid transform. Play with basis vectors î and ĵ right here.
          </p>
        </div>

        <MatrixPlayground isModal={false} />
      </section>

      {/* Curriculum Milestones Showcase */}
      <section style={{ marginBottom: '5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span className="badge badge-simulation">Complete Launch Curriculum</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>● READY</span>
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
              10 Pedagogical Milestones in Linear Algebra
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              Strict prerequisite sequencing: each concept builds systematically upon the previous intuition.
            </p>
          </div>

          <button 
            className="btn btn-primary"
            onClick={() => setActivePage('quiz')}
            style={{ gap: '0.5rem' }}
          >
            <span>Personalize This Curriculum</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.25rem'
        }}>
          {milestones.map((m) => (
            <div 
              key={m.num}
              className="card"
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderLeft: '3px solid var(--accent-primary)',
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.7) 0%, rgba(21, 31, 50, 0.5) 100%)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    color: 'var(--accent-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    MILESTONE {m.num}
                  </span>
                  <span style={{
                    fontSize: '0.7rem',
                    color: 'var(--accent-cyan)',
                    background: 'rgba(6, 182, 212, 0.1)',
                    border: '1px solid rgba(6, 182, 212, 0.25)',
                    padding: '0.1rem 0.45rem',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {m.formula}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.45rem' }}>
                  {m.title}
                </h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.55' }}>
                  {m.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Coming Soon Subjects */}
      <section style={{ marginBottom: '5rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
            Future Mathematics Roadmaps
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Linear Algebra is active today. Community curriculums for other intuitive branches are in design.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.25rem'
        }}>
          {comingSoonSubjects.map((subj) => (
            <div 
              key={subj.name}
              className="card"
              style={{
                opacity: 0.75,
                background: 'rgba(15, 23, 42, 0.4)',
                borderStyle: 'dashed'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  color: 'var(--text-dim)',
                  fontWeight: 'bold'
                }}>
                  {subj.icon}
                </div>

                <span style={{
                  background: 'rgba(148, 163, 184, 0.1)',
                  color: 'var(--text-dim)',
                  border: '1px solid var(--border)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '9999px',
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}>
                  <Lock size={10} />
                  COMING SOON
                </span>
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.35rem', color: 'var(--text-muted)' }}>
                {subj.name}
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-dim)', lineHeight: '1.5', marginBottom: '0.75rem' }}>
                {subj.desc}
              </p>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                {subj.mathTag}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Corollary / Methodology */}
      <section style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '3rem 2.25rem'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.5rem' }}>
            The Corollary Engine Philosophy
          </h2>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            We reject the idea that mathematics must be experienced as cold formal bureaucracy.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '2rem'
        }}>
          <div>
            <div style={{ color: 'var(--accent-cyan)', marginBottom: '0.75rem' }}>
              <Layers size={30} />
            </div>
            <h4 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.4rem' }}>
              Prerequisite Order
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              No cognitive dissonance. You cannot master eigenvalues before transformations, and you cannot understand SVD before the spectral theorem.
            </p>
          </div>

          <div>
            <div style={{ color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>
              <Compass size={30} />
            </div>
            <h4 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.4rem' }}>
              Multi-Objective Affinity ML
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Our engine scores each resource across visual geometry, pure theory, calculus connections, data science, and interactive toys.
            </p>
          </div>

          <div>
            <div style={{ color: 'var(--accent-emerald)', marginBottom: '0.75rem' }}>
              <CheckCircle2 size={30} />
            </div>
            <h4 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.4rem' }}>
              Community Curated & Vetted
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Automated safety and educational domain heuristics ensure only transformative, intuitive resources enter the knowledge base.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}

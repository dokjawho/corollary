import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Sparkles, Layers, Sliders, Check, HelpCircle } from 'lucide-react';

export default function MatrixPlayground({ isModal = false, onClose = null }) {
  // Matrix [[a, b], [c, d]]
  const [a, setA] = useState(1);
  const [b, setB] = useState(0.5);
  const [c, setC] = useState(0);
  const [d, setD] = useState(1);

  const [animProgress, setAnimProgress] = useState(1); // 0 (Identity) to 1 (Target Matrix)
  const [isAnimating, setIsAnimating] = useState(false);
  const [showOriginalGrid, setShowOriginalGrid] = useState(true);

  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Presets
  const presets = [
    { name: 'Identity (No Morph)', a: 1, b: 0, c: 0, d: 1, desc: 'Original unaltered Cartesian plane' },
    { name: 'Horizontal Shear', a: 1, b: 1.5, c: 0, d: 1, desc: 'Sliding top rows proportionally to y' },
    { name: '90° Rotation', a: 0, b: -1, c: 1, d: 0, desc: 'Rigid counter-clockwise rotation' },
    { name: 'Reflection (Y-Axis)', a: -1, b: 0, c: 0, d: 1, desc: 'Flips orientation; negative determinant' },
    { name: 'Squeeze Mapping', a: 2, b: 0, c: 0, d: 0.5, desc: 'Area-preserving hyperbolic stretch' },
    { name: 'Singular (Collapse)', a: 1, b: 1, c: 1, d: 1, desc: 'det = 0; flattens 2D plane into a 1D line' },
  ];

  const applyPreset = (preset) => {
    setA(preset.a);
    setB(preset.b);
    setC(preset.c);
    setD(preset.d);
    triggerMorphAnimation();
  };

  const triggerMorphAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    let start = null;
    const duration = 800; // ms

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimProgress(eased);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsAnimating(false);
        setAnimProgress(1);
      }
    };
    animationFrameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Mathematical computations
  const det = a * d - b * c;
  const trace = a + d;
  const discriminant = trace * trace - 4 * det;

  let eigenvalueText = '';
  if (discriminant > 0) {
    const l1 = ((trace + Math.sqrt(discriminant)) / 2).toFixed(2);
    const l2 = ((trace - Math.sqrt(discriminant)) / 2).toFixed(2);
    eigenvalueText = `λ₁ = ${l1}, λ₂ = ${l2} (Real scaling)`;
  } else if (discriminant === 0) {
    const l = (trace / 2).toFixed(2);
    eigenvalueText = `λ = ${l} (Repeated eigenvalue)`;
  } else {
    const realPart = (trace / 2).toFixed(2);
    const imagPart = (Math.sqrt(-discriminant) / 2).toFixed(2);
    eigenvalueText = `λ = ${realPart} ± ${imagPart}i (Rotation & scale)`;
  }

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const unitScale = 55; // 55px per 1 mathematical unit

    // Interpolate between Identity and Target matrix
    const curA = 1 + (a - 1) * animProgress;
    const curB = 0 + (b - 0) * animProgress;
    const curC = 0 + (c - 0) * animProgress;
    const curD = 1 + (d - 1) * animProgress;

    // Helper: Map math coordinates (x, y) to canvas (px, py)
    const toCanvas = (x, y) => ({
      x: centerX + x * unitScale,
      y: centerY - y * unitScale, // Invert Y for canvas
    });

    // Helper: Apply current matrix to math (x, y)
    const transform = (x, y) => ({
      x: curA * x + curB * y,
      y: curC * x + curD * y,
    });

    // 1. Draw Original Faint Grid if enabled
    if (showOriginalGrid) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);

      for (let i = -6; i <= 6; i++) {
        const p1 = toCanvas(i, -6);
        const p2 = toCanvas(i, 6);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        const p3 = toCanvas(-6, i);
        const p4 = toCanvas(6, i);
        ctx.beginPath();
        ctx.moveTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // 2. Draw Morphed Grid Lines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.28)';
    ctx.lineWidth = 1.2;

    for (let i = -5; i <= 5; i++) {
      // Vertical grid line (x = i, y from -5 to 5)
      const t1 = transform(i, -5);
      const t2 = transform(i, 5);
      const c1 = toCanvas(t1.x, t1.y);
      const c2 = toCanvas(t2.x, t2.y);

      ctx.beginPath();
      ctx.moveTo(c1.x, c1.y);
      ctx.lineTo(c2.x, c2.y);
      ctx.stroke();

      // Horizontal grid line (y = i, x from -5 to 5)
      const t3 = transform(-5, i);
      const t4 = transform(5, i);
      const c3 = toCanvas(t3.x, t3.y);
      const c4 = toCanvas(t4.x, t4.y);

      ctx.beginPath();
      ctx.moveTo(c3.x, c3.y);
      ctx.lineTo(c4.x, c4.y);
      ctx.stroke();
    }

    // 3. Draw Transformed Unit Square (Parallelogram)
    const p0 = toCanvas(...Object.values(transform(0, 0)));
    const pI = toCanvas(...Object.values(transform(1, 0)));
    const pIJ = toCanvas(...Object.values(transform(1, 1)));
    const pJ = toCanvas(...Object.values(transform(0, 1)));

    ctx.fillStyle = det >= 0 ? 'rgba(6, 182, 212, 0.18)' : 'rgba(244, 63, 94, 0.18)';
    ctx.strokeStyle = det >= 0 ? 'rgba(6, 182, 212, 0.7)' : 'rgba(244, 63, 94, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(pI.x, pI.y);
    ctx.lineTo(pIJ.x, pIJ.y);
    ctx.lineTo(pJ.x, pJ.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Draw Coordinate Axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1.5;
    // X axis
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    // Y axis
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // Helper: Draw Arrow
    const drawArrow = (fromX, fromY, toX, toY, color, label) => {
      const headlen = 9;
      const angle = Math.atan2(toY - fromY, toX - fromX);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      // Label
      ctx.font = 'bold 12px monospace';
      ctx.fillText(label, toX + 8, toY - 6);
    };

    // 5. Draw Transformed Basis Vectors: T(i) and T(j)
    // T(i) = [a, c] (Emerald Green)
    drawArrow(p0.x, p0.y, pI.x, pI.y, '#10b981', `T(î) = [${curA.toFixed(2)}, ${curC.toFixed(2)}]`);
    // T(j) = [b, d] (Rose Red)
    drawArrow(p0.x, p0.y, pJ.x, pJ.y, '#f43f5e', `T(ĵ) = [${curB.toFixed(2)}, ${curD.toFixed(2)}]`);

  }, [a, b, c, d, animProgress, showOriginalGrid]);

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: '16px',
      padding: '1.75rem',
      position: 'relative',
      maxWidth: isModal ? '900px' : '100%',
      margin: '0 auto',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{
              background: 'rgba(99, 102, 241, 0.15)',
              color: 'var(--accent-primary)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '6px',
              padding: '0.15rem 0.5rem',
              fontSize: '0.75rem',
              fontWeight: '700',
              fontFamily: 'var(--font-mono)'
            }}>
              Interactive 2D Sandbox
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              T: ℝ² → ℝ²
            </span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em', margin: 0 }}>
            Visual Matrix Transformation Lab
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Adjust matrix coefficients to see space stretch, rotate, shear, and preserve or invert volume.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="btn btn-sm btn-outline"
            style={{ borderRadius: '8px' }}
          >
            ✕ Close Lab
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 440px) 1fr', gap: '1.75rem', alignItems: 'start' }}>
        
        {/* Left: Canvas Visualizer */}
        <div>
          <div style={{
            position: 'relative',
            background: '#070b14',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <canvas
              ref={canvasRef}
              width={420}
              height={420}
              style={{ display: 'block', maxWidth: '100%' }}
            />

            {/* Quick Canvas Overlay Badges */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              pointerEvents: 'none'
            }}>
              <span style={{
                background: 'rgba(7, 11, 20, 0.85)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: '6px',
                padding: '0.15rem 0.45rem',
                fontSize: '0.7rem',
                color: '#10b981',
                fontFamily: 'var(--font-mono)',
                backdropFilter: 'blur(4px)'
              }}>
                ● î = [1, 0]ᵀ (Basis X)
              </span>
              <span style={{
                background: 'rgba(7, 11, 20, 0.85)',
                border: '1px solid rgba(244, 63, 94, 0.4)',
                borderRadius: '6px',
                padding: '0.15rem 0.45rem',
                fontSize: '0.7rem',
                color: '#f43f5e',
                fontFamily: 'var(--font-mono)',
                backdropFilter: 'blur(4px)'
              }}>
                ● ĵ = [0, 1]ᵀ (Basis Y)
              </span>
            </div>

            <div style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              display: 'flex',
              gap: '0.5rem'
            }}>
              <button
                className="btn btn-sm btn-primary"
                onClick={triggerMorphAnimation}
                disabled={isAnimating}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', gap: '0.3rem' }}
              >
                <Play size={12} />
                <span>Replay Morph</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={showOriginalGrid}
                onChange={(e) => setShowOriginalGrid(e.target.checked)}
              />
              Show Unmorphed Cartesian Grid (Dotted)
            </label>

            <button
              onClick={() => applyPreset(presets[0])}
              style={{ background: 'transparent', color: 'var(--text-dim)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <RotateCcw size={12} />
              Reset Matrix
            </button>
          </div>
        </div>

        {/* Right: Controls & Real-Time Invariants */}
        <div>
          {/* Matrix Input Bracket */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                Transformation Matrix A:
              </span>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                x' = Ax
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2.5rem', color: 'var(--text-dim)', fontWeight: '200' }}>[</span>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', width: '220px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#10b981', fontFamily: 'var(--font-mono)' }}>a (i_x)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={a}
                    onChange={(e) => setA(parseFloat(e.target.value) || 0)}
                    className="form-input"
                    style={{ textAlign: 'center', padding: '0.4rem', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#f43f5e', fontFamily: 'var(--font-mono)' }}>b (j_x)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={b}
                    onChange={(e) => setB(parseFloat(e.target.value) || 0)}
                    className="form-input"
                    style={{ textAlign: 'center', padding: '0.4rem', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#10b981', fontFamily: 'var(--font-mono)' }}>c (i_y)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={c}
                    onChange={(e) => setC(parseFloat(e.target.value) || 0)}
                    className="form-input"
                    style={{ textAlign: 'center', padding: '0.4rem', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: '#f43f5e', fontFamily: 'var(--font-mono)' }}>d (j_y)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={d}
                    onChange={(e) => setD(parseFloat(e.target.value) || 0)}
                    className="form-input"
                    style={{ textAlign: 'center', padding: '0.4rem', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>

              <span style={{ fontSize: '2.5rem', color: 'var(--text-dim)', fontWeight: '200' }}>]</span>
            </div>
          </div>

          {/* Real-time Mathematical Invariants */}
          <div style={{
            background: 'rgba(9, 13, 22, 0.6)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '1.25rem'
          }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)', marginBottom: '0.75rem' }}>
              Mathematical Invariants & Spectral Analysis
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
              
              {/* Determinant */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>Determinant det(A):</span>
                <span style={{
                  fontWeight: '700',
                  color: det > 0 ? '#10b981' : (det < 0 ? '#f43f5e' : '#f59e0b'),
                  background: 'rgba(255,255,255,0.05)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '4px'
                }}>
                  {det.toFixed(2)}
                </span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0, lineHeight: '1.3' }}>
                {det > 0 && 'Area scaled by factor of ' + det.toFixed(2) + '; orientation preserved.'}
                {det < 0 && 'Area scaled by ' + Math.abs(det).toFixed(2) + '; space flipped inside-out (orientation reversed).'}
                {det === 0 && '⚠️ Singular matrix! Space compressed to 1D line; volume collapses to 0; no inverse exists.'}
              </p>

              {/* Trace */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Trace tr(A) = a + d:</span>
                <span style={{ color: '#06b6d4', fontWeight: '600' }}>{trace.toFixed(2)}</span>
              </div>

              {/* Eigenvalues */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '0.25rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Eigenvalues:</span>
                <span style={{ color: 'var(--text-main)', textAlign: 'right', fontSize: '0.8rem' }}>{eigenvalueText}</span>
              </div>
            </div>
          </div>

          {/* Famous Canonical Presets */}
          <div>
            <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Explore Canonical Presets:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
              {presets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => applyPreset(p)}
                  className="btn btn-sm btn-outline"
                  style={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.75rem',
                    borderRadius: '8px'
                  }}
                  title={p.desc}
                >
                  <Sparkles size={12} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

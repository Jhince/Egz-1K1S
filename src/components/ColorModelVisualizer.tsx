import React, { useState } from 'react';

export const ColorModelVisualizer: React.FC = () => {
  const [r, setR] = useState(107);
  const [g, setG] = useState(127);
  const [b, setB] = useState(110);

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const c = 1 - rn;
  const m = 1 - gn;
  const y = 1 - bn;
  const k = Math.min(c, m, y);
  const c2 = c - k;
  const m2 = m - k;
  const y2 = y - k;

  const hex =
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).toUpperCase().padStart(2, '0'))
      .join('');

  return (
    <div
      style={{
        background: 'var(--bg-card-elevated)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: 18,
        marginTop: 14,
      }}
    >
      <div className="calm-kicker" style={{ marginBottom: 12 }}>
        INTERAKTYVUS RGB ↔ CMY ↔ CMYK ↔ HEX LABORATORIJOS VIZUALIZATORIUS
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0, 1fr)', gap: 18, alignItems: 'center' }}>
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: 18,
            backgroundColor: hex,
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: 8,
          }}
        >
          <span
            className="mono"
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              padding: '2px 7px',
              borderRadius: 999,
              background: 'rgba(0,0,0,0.45)',
              color: '#fff',
            }}
          >
            {hex}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'R (Raudona)', val: r, set: setR, norm: rn },
            { label: 'G (Žalia)', val: g, set: setG, norm: gn },
            { label: 'B (Mėlyna)', val: b, set: setB, norm: bn },
          ].map((ch) => (
            <label key={ch.label} style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{ch.label}</span>
                <span className="mono" style={{ fontWeight: 600 }}>
                  {ch.val} (norm. {ch.norm.toFixed(2)})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={ch.val}
                onChange={(e) => ch.set(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--sage)' }}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ gap: 10, marginTop: 14 }}>
        <div className="formula-box" style={{ fontSize: 12.5, padding: '9px 12px' }}>
          <strong>1. CMY = (1 - R, 1 - G, 1 - B):</strong>
          {'\n'}C = {c.toFixed(2)}, M = {m.toFixed(2)}, Y = {y.toFixed(2)}
        </div>
        <div className="formula-box" style={{ fontSize: 12.5, padding: '9px 12px' }}>
          <strong>2. CMYK (K = min = {k.toFixed(2)}):</strong>
          {'\n'}C&apos; = {c2.toFixed(2)}, M&apos; = {m2.toFixed(2)}, Y&apos; = {y2.toFixed(2)}, K = {k.toFixed(2)}
        </div>
      </div>
    </div>
  );
};

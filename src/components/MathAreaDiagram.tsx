import React from 'react';

interface MathAreaDiagramProps {
  kind: 'ctg_area' | 'parabola_line' | 'sin_area';
}

export const MathAreaDiagram: React.FC<MathAreaDiagramProps> = ({ kind }) => {
  return (
    <div
      style={{
        marginTop: 14,
        padding: 16,
        borderRadius: 14,
        background: 'var(--bg-card-elevated)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div className="calm-kicker" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
        FIGŪROS ESKIZAS (PLOTO UŽDAVINYS)
      </div>

      {kind === 'ctg_area' && (
        <svg viewBox="0 0 320 170" style={{ width: '100%', maxWidth: 340, height: 'auto' }}>
          {/* Axes */}
          <line x1="20" y1="130" x2="300" y2="130" stroke="var(--text-muted)" strokeWidth="1.2" />
          <line x1="45" y1="15" x2="45" y2="155" stroke="var(--text-muted)" strokeWidth="1.2" />
          {/* Asymptote x = pi */}
          <line x1="90" y1="18" x2="90" y2="150" stroke="var(--sand)" strokeWidth="1" strokeDasharray="4 4" />
          {/* Shaded area between x=5pi/4 (150) and x=3pi/2 (220) */}
          <path
            d="M 150 130 L 150 70 Q 182 105 220 130 Z"
            fill="var(--sage)"
            fillOpacity="0.28"
          />
          {/* Curve y = ctg(x) */}
          <path
            d="M 104 20 Q 125 50 150 70 Q 182 105 220 130 Q 252 145 275 158"
            fill="none"
            stroke="var(--sage)"
            strokeWidth="2.4"
          />
          {/* Vertical boundary x = 5pi/4 */}
          <line x1="150" y1="30" x2="150" y2="135" stroke="var(--status-warning)" strokeWidth="1.6" strokeDasharray="3 3" />
          {/* Labels */}
          <text x="84" y="146" fontSize="11" fill="var(--text-muted)">π</text>
          <text x="136" y="148" fontSize="11" fill="var(--text-primary)" fontWeight="600">5π/4</text>
          <text x="210" y="148" fontSize="11" fill="var(--text-primary)" fontWeight="600">3π/2</text>
          <text x="165" y="114" fontSize="12" fill="var(--sage)" fontWeight="600">S</text>
          <text x="162" y="55" fontSize="11" fill="var(--sage)">y = ctg x</text>
          <text x="292" y="125" fontSize="11" fill="var(--text-muted)">x</text>
          <text x="52" y="22" fontSize="11" fill="var(--text-muted)">y</text>
        </svg>
      )}

      {kind === 'parabola_line' && (
        <svg viewBox="0 0 320 170" style={{ width: '100%', maxWidth: 340, height: 'auto' }}>
          <line x1="25" y1="140" x2="295" y2="140" stroke="var(--text-muted)" strokeWidth="1.2" />
          <line x1="65" y1="15" x2="65" y2="155" stroke="var(--text-muted)" strokeWidth="1.2" />
          {/* Shaded between y = 2x and y = x^2 on [0, 2] -> x: 65..225, y: 140..40 */}
          <path
            d="M 65 140 L 225 40 Q 145 140 65 140 Z"
            fill="var(--sage)"
            fillOpacity="0.28"
          />
          {/* Line y = 2x */}
          <line x1="50" y1="150" x2="245" y2="28" stroke="var(--status-warning)" strokeWidth="2" />
          {/* Parabola y = x^2 */}
          <path d="M 35 128 Q 65 152 145 115 T 238 22" fill="none" stroke="var(--sage)" strokeWidth="2.4" />
          <circle cx="65" cy="140" r="3.5" fill="var(--text-primary)" />
          <circle cx="225" cy="40" r="3.5" fill="var(--text-primary)" />
          <text x="55" y="154" fontSize="11" fill="var(--text-primary)" fontWeight="600">0</text>
          <text x="220" y="154" fontSize="11" fill="var(--text-primary)" fontWeight="600">2</text>
          <line x1="225" y1="40" x2="225" y2="140" stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="3 3" />
          <text x="145" y="102" fontSize="12" fill="var(--sage)" fontWeight="600">S</text>
          <text x="115" y="68" fontSize="11" fill="var(--status-warning)">y = 2x</text>
          <text x="235" y="72" fontSize="11" fill="var(--sage)">y = x²</text>
        </svg>
      )}

      {kind === 'sin_area' && (
        <svg viewBox="0 0 320 170" style={{ width: '100%', maxWidth: 340, height: 'auto' }}>
          <line x1="25" y1="130" x2="295" y2="130" stroke="var(--text-muted)" strokeWidth="1.2" />
          <line x1="55" y1="18" x2="55" y2="152" stroke="var(--text-muted)" strokeWidth="1.2" />
          <path d="M 55 130 Q 155 10 255 130 Z" fill="var(--sage)" fillOpacity="0.28" />
          <path d="M 55 130 Q 155 10 255 130" fill="none" stroke="var(--sage)" strokeWidth="2.4" />
          <text x="48" y="147" fontSize="11" fill="var(--text-primary)" fontWeight="600">0</text>
          <text x="250" y="147" fontSize="11" fill="var(--text-primary)" fontWeight="600">π</text>
          <text x="150" y="100" fontSize="12" fill="var(--sage)" fontWeight="600">S</text>
          <text x="180" y="55" fontSize="11" fill="var(--sage)">y = sin x</text>
        </svg>
      )}
    </div>
  );
};
